/* Compras con Google Play (plugin @capgo/native-purchases).
   Acá solo se habla con la tienda; qué entrega cada producto está en game.js (iapGrant).
   Los IDs tienen que ser iguales a los cargados en Play Console: no se pueden cambiar después. */
window.NativeIAP=(()=>{
  const C=window.Capacitor,P=C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.NativePurchases;
  const IDS={prem:"premium",c1:"monedas_1000",c2:"monedas_5000",g1:"gemas_50",evpass:"pase_evento"};
  const KEYS=Object.fromEntries(Object.entries(IDS).map(([k,id])=>[id,k]));
  const ONCE="prem"; // se compra una sola vez; el resto se consume para poder volver a comprarlo
  const prices={};
  const wrap=p=>({key:KEYS[p.productIdentifier],token:p.purchaseToken||p.transactionId,ack:p.isAcknowledged===true,paid:p.purchaseState===undefined||String(p.purchaseState)==="1"});
  async function init(onUpdate){
    if(!P)return;
    // sin esto el plugin confirma solo las compras pendientes, antes de que el juego entregue el premio
    await P.configure({autoFinishTransactions:false}).catch(()=>{});
    if(onUpdate)P.addListener("transactionUpdated",onUpdate);
  }
  async function loadPrices(){
    if(!P)return;
    const r=await P.getProducts({productIdentifiers:Object.values(IDS),productType:"inapp"});
    (r.products||[]).forEach(p=>{const k=KEYS[p.identifier];if(k&&p.priceString)prices[k]=p.priceString});
  }
  // abre la ventana de pago; si falla, el error trae un código (USER_CANCELED, PURCHASE_PENDING, ITEM_ALREADY_OWNED…)
  async function buy(key){return wrap(await P.purchaseProduct({productIdentifier:IDS[key],productType:"inapp",quantity:1,isConsumable:false,autoAcknowledgePurchases:false}))}
  // compras pagadas que Google todavía guarda: Premium y lo que no se terminó de entregar
  async function owned(){const r=await P.getPurchases({productType:"inapp"});return (r.purchases||[]).map(wrap).filter(p=>p.key&&p.token&&p.paid)}
  // avisa a Google que el premio ya se entregó; si no se avisa en 3 días, Google devuelve la plata
  async function finish(p){if(p.key!==ONCE)await P.consumePurchase({purchaseToken:p.token});else if(!p.ack)await P.acknowledgePurchase({purchaseToken:p.token})}
  return{on:!!P,init,loadPrices,buy,owned,finish,price:k=>prices[k]};
})();
