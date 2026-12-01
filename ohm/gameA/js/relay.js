'use strict';
// ---------- relay fallback: when a direct (WebRTC) link is impossible, pass the same messages through a free public MQTT broker.
// No account, plain secure WebSocket, so it works across any network. The brokers are PUBLIC: nothing sent here is private.
// A relay link looks like a PeerJS connection (open / send / on / close), so net.js treats both the same way.
const BROKERS=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const RT='fivenightsdead/v1/';
const randId=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');
// ----- just enough MQTT 3.1.1 (QoS 0): connect, subscribe, publish, ping -----
function mqtt(url,onUp,onMsg,onDown){
  let ws,buf=new Uint8Array(0),ping=0,dead=false;
  const enc=new TextEncoder(),dec=new TextDecoder(),str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
  const pkt=(type,body)=>{const len=[];let n=body.length;do{let d=n%128;n=n>>7;if(n)d|=128;len.push(d)}while(n);
    if(ws.readyState==1){const out=new Uint8Array(1+len.length+body.length);out[0]=type;out.set(len,1);out.set(body,1+len.length);ws.send(out)}};
  const down=()=>{if(dead)return;dead=true;clearInterval(ping);clearTimeout(limit);try{ws.close()}catch(e){}onDown()};
  const limit=setTimeout(down,6000);
  const api={onSub:null,
    sub:(topic,done)=>{api.onSub=done;pkt(0x82,[0,1,...str(topic),0])},
    pub:(topic,text)=>{const t=str(topic),p=enc.encode(text),b=new Uint8Array(t.length+p.length);b.set(t);b.set(p,t.length);pkt(0x30,b)},
    end:()=>{dead=true;clearInterval(ping);clearTimeout(limit);setTimeout(()=>{try{ws.close()}catch(e){}},200)}};   // small delay lets a last "bye" leave
  try{ws=new WebSocket(url,'mqtt')}catch(e){setTimeout(down);return api}
  ws.binaryType='arraybuffer';ws.onclose=ws.onerror=down;
  ws.onopen=()=>pkt(0x10,[...str('MQTT'),4,2,0,30,...str('fnd'+randId())]);
  ws.onmessage=e=>{
    const a=new Uint8Array(e.data),m=new Uint8Array(buf.length+a.length);m.set(buf);m.set(a,buf.length);buf=m;
    for(;;){   // a WebSocket frame can hold part of a packet, or several
      let n=0,s=1,i=1,d;do{if(i>=buf.length)return;d=buf[i++];n+=(d&127)*s;s*=128}while(d&128);
      if(buf.length<i+n)return;
      const type=buf[0]>>4,body=buf.subarray(i,i+n);buf=buf.slice(i+n);
      if(dead)return;
      if(type==2){if(body[1])return down();clearTimeout(limit);ping=setInterval(()=>pkt(0xC0,[]),15000);onUp()}
      else if(type==9){const f=api.onSub;api.onSub=null;f&&f()}
      else if(type==3){const l=(body[0]<<8)|body[1];let j;try{j=JSON.parse(dec.decode(body.subarray(2+l)))}catch(x){continue}if(j)onMsg(j)}
    }
  };
  return api;
}
// ----- a connection carried over the broker -----
function relayConn(post,cleanup){
  const h={};
  const c={open:true,relay:true,last:Date.now(),
    on:(ev,f)=>{h[ev]=f},emit:(ev,x)=>{if(h[ev])h[ev](x)},
    send:d=>{if(c.open)post({d})},
    end:()=>{if(!c.open)return;post({k:'bye'});c.open=false;clearInterval(c.beat);cleanup()},   // we leave: no 'close' event for ourselves
    close:()=>{if(!c.open)return;c.end();c.emit('close')},
    got:j=>{c.last=Date.now();if(j.k=='bye'){c.open=false;clearInterval(c.beat);cleanup();c.emit('close')}else if(j.d)c.emit('data',j.d)}};
  c.beat=setInterval(()=>{if(Date.now()-c.last>15000)c.close();else post({k:'p'})},3000);   // heartbeat: notices a vanished player
  return c;
}
// host listens on every broker that answers, so a guest can use whichever one it reaches
function relayHost(code,onGuest,onReady,onDead){
  const links=[],conns=new Map();let failed=0,stopped=false;
  for(const url of BROKERS){
    const m=mqtt(url,()=>m.sub(RT+code+'/h',onReady),j=>{
      const id=String(j.c||'');if(!/^[0-9a-f]{16}$/.test(id))return;
      let c=conns.get(id);
      if(j.k=='open'){
        if(c||conns.size>=8)return;   // cap: strangers on a public broker cannot pile up connections
        const topic=RT+code+'/c/'+id,post=o=>m.pub(topic,JSON.stringify(o));
        c=relayConn(post,()=>conns.delete(id));conns.set(id,c);post({k:'ok'});onGuest(c);c.emit('open');
      }else if(c)c.got(j);
    },()=>{if(!stopped&&++failed==BROKERS.length)onDead()});
    links.push(m);
  }
  return()=>{stopped=true;for(const c of [...conns.values()])c.end();for(const m of links)m.end()};
}
// guest: try the brokers one by one until the host answers
function relayJoin(code,onOpen,onFail){
  let i=0,m=null,conn=null,wait=0,stopped=false;
  const id=randId();
  const next=()=>{
    clearTimeout(wait);if(m)m.end();if(stopped)return;
    if(i>=BROKERS.length)return onFail();
    let moved=false;const skip=()=>{if(!moved&&!conn){moved=true;next()}};
    const link=mqtt(BROKERS[i++],()=>link.sub(RT+code+'/c/'+id,()=>{link.pub(RT+code+'/h',JSON.stringify({c:id,k:'open'}));wait=setTimeout(skip,4000)}),
      j=>{if(conn)conn.got(j);else if(j.k=='ok'&&!moved){clearTimeout(wait);
        conn=relayConn(o=>link.pub(RT+code+'/h',JSON.stringify(Object.assign({c:id},o))),()=>link.end());onOpen(conn)}},
      ()=>{if(conn)conn.close();else skip()});
    m=link;
  };
  next();
  return()=>{stopped=true;clearTimeout(wait);if(conn)conn.end();else if(m)m.end()};
}
