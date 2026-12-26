const {getAdmin,authUser,reply,method}=require('./_firebase');
exports.handler=async event=>{try{
 method(event,'POST'); const user=await authUser(event); const body=JSON.parse(event.body||'{}');
 const type=String(body.type||''); const methodName=String(body.method||''); const sender=String(body.sender||'').trim(); const trxId=String(body.trxId||'').trim().toUpperCase(); const amount=Number(body.amount);
 if(!['activation','deposit'].includes(type)) return reply(400,{error:'Invalid payment type'});
 if(!['bKash','Nagad','Rocket'].includes(methodName)) return reply(400,{error:'Invalid payment method'});
 if(!/^01\d{9}$/.test(sender)) return reply(400,{error:'Enter a valid Bangladesh mobile number'});
 if(!/^[A-Z0-9-]{5,40}$/.test(trxId)) return reply(400,{error:'Invalid TrxID'});
 if(!Number.isFinite(amount)||amount<=0||amount>100000||(type==='activation'&&amount!==200)) return reply(400,{error:'Invalid amount'});
 const db=getAdmin().firestore(); const ref=db.collection('tms_payment_requests');
 const result=await db.runTransaction(async tx=>{
  const dup=await tx.get(ref.where('trxId','==',trxId).limit(1)); if(!dup.empty) throw Object.assign(new Error('This TrxID has already been submitted'),{statusCode:409});
  const pending=await tx.get(ref.where('uid','==',user.uid).where('status','==','pending').limit(1)); if(!pending.empty) throw Object.assign(new Error('You already have a pending payment request'),{statusCode:409});
  const doc=ref.doc(); tx.set(doc,{uid:user.uid,email:user.email||'',type,method:methodName,sender,trxId,amount,status:'pending',createdAt:getAdmin().firestore.FieldValue.serverTimestamp()}); return doc.id;
 });
 return reply(200,{success:true,id:result,message:'Request submitted for manual verification'});
}catch(e){return reply(e.statusCode||400,{error:e.message||'Request failed'});}};
