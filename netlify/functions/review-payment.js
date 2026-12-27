const {getAdmin,authUser,reply,method,OWNER_UID}=require('./_firebase');
exports.handler=async event=>{try{
 method(event,'POST'); const user=await authUser(event); if(user.uid!==OWNER_UID) return reply(403,{error:'Owner access required'});
 const {id,decision}=JSON.parse(event.body||'{}'); if(!id||!['approve','reject'].includes(decision)) return reply(400,{error:'Invalid review request'});
 const a=getAdmin(),db=a.firestore(),ref=db.collection('tms_payment_requests').doc(String(id));
 await db.runTransaction(async tx=>{const snap=await tx.get(ref); if(!snap.exists) throw Object.assign(new Error('Request not found'),{statusCode:404}); const r=snap.data(); if(r.status!=='pending') throw Object.assign(new Error('Request already reviewed'),{statusCode:409});
  const userRef=db.collection('tms_users').doc(r.uid); const us=await tx.get(userRef); const u=us.exists?us.data():{};
  if(decision==='approve'){
   if(r.type==='activation'){ if(u.accountActive===true) throw Object.assign(new Error('Account already active'),{statusCode:409}); tx.set(userRef,{accountActive:true,activationVerifiedAt:a.firestore.FieldValue.serverTimestamp()},{merge:true}); }
   else if(r.type==='deposit'){tx.set(userRef,{balance:a.firestore.FieldValue.increment(r.amount)},{merge:true});}
  }
  tx.update(ref,{status:decision==='approve'?'approved':'rejected',reviewedAt:a.firestore.FieldValue.serverTimestamp(),reviewedBy:user.uid});
 }); return reply(200,{success:true,status:decision==='approve'?'approved':'rejected'});
}catch(e){return reply(e.statusCode||400,{error:e.message||'Review failed'});}};
