'use strict';
// ---------- title / lobby screens ----------
const show=id=>{$('m').hidden=true;$(id).hidden=false};
$('solo').onclick=()=>{mode='solo';mySlot=0;startRound()};
$('host').onclick=()=>{mode='host';mySlot=0;show('hp');
  $('slots').innerHTML=[1,2,3].map(i=>`<div class="s">Player ${i+1} <button onclick="mkInvite(${i})">Create invite</button><br><textarea id="o${i}" readonly placeholder="invite → send to friend"></textarea> <textarea id="a${i}" placeholder="paste friend's answer"></textarea> <button onclick="accept(${i})">Connect</button> <span id="t${i}"></span></div>`).join('')};
$('join').onclick=()=>{mode='client';show('j')};
$('go').onclick=()=>{startRound();sendGo()};
$('mk').onclick=async()=>{try{$('jt').textContent='gathering…';$('ans').value=await joinAnswer($('inv').value);$('jt').textContent='send answer to host, then wait for start'}catch(e){$('jt').textContent='bad invite: '+e.message}};
async function mkInvite(i){$('t'+i).textContent='gathering…';$('o'+i).value=await hostInvite(i);$('t'+i).textContent='send invite, paste answer, Connect'}
async function accept(i){try{await peers[i].pc.setRemoteDescription(dec($('a'+i).value));$('t'+i).textContent='connecting…'}catch(e){$('t'+i).textContent='bad answer: '+e.message}}
$('diff').onchange=e=>{SET.diff=+e.target.value};
$('sens').oninput=e=>{SET.sens=.0025*e.target.value};
$('vol').oninput=e=>setVolume(+e.target.value);
