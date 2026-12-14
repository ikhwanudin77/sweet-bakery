const SHIPPING_COST=10000;
function renderCheckout(){
  const cart=getCart(),target=document.getElementById("checkoutItems");
  const subtotal=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);
  target.innerHTML=cart.map((item)=>`<article class="bag-item">
    <img src="${item.image}" alt="${item.name}">
    <div class="bag-item-description"><span class="bag-item-category">SWEET BAKERY / 0${item.id}</span><h3>${item.name}</h3><small>${item.variant}</small><b>${formatRupiah(item.price*item.quantity)}</b></div>
    <div class="bag-item-qty"><button type="button" data-qty="minus" data-id="${item.id}" data-variant="${item.variant}">−</button><span>${item.quantity}</span><button type="button" data-qty="plus" data-id="${item.id}" data-variant="${item.variant}">+</button><button class="bag-remove" type="button" data-qty="remove" data-id="${item.id}" data-variant="${item.variant}" aria-label="Hapus ${item.name}">×</button></div>
  </article>`).join("");
  document.getElementById("checkoutEmpty").classList.toggle("hidden",cart.length>0);
  document.getElementById("subtotalValue").textContent=formatRupiah(subtotal);
  document.getElementById("shippingValue").textContent=formatRupiah(subtotal?SHIPPING_COST:0);
  document.getElementById("totalValue").textContent=formatRupiah(subtotal?subtotal+SHIPPING_COST:0);
  document.getElementById("placeOrderButton").disabled=cart.length===0;
}
function renderOrderHistory(){
  const target=document.getElementById("orderHistory"),orders=JSON.parse(localStorage.getItem(ORDER_KEY))||[];
  if(!orders.length){target.innerHTML='<p class="history-empty">Belum ada pesanan tercatat di browser ini.</p>';return;}
  target.innerHTML=orders.slice().reverse().map((order)=>`<article class="history-row"><div><b>${order.orderId}</b><span>${order.date}</span></div><div><b>${order.customerName}</b><span>${order.items.length} jenis produk · ${order.paymentMethod}</span></div><strong>${formatRupiah(order.total)}</strong></article>`).join("");
}
function clearErrors(){
  document.querySelectorAll(".field-error").forEach((node)=>node.textContent="");
  document.querySelectorAll(".input-block input,.input-block textarea").forEach((node)=>node.classList.remove("invalid"));
}
function fieldError(inputId,errorId,message){
  document.getElementById(inputId).classList.add("invalid");document.getElementById(errorId).textContent=message;
}
function validateOrder(){
  clearErrors();let valid=true;
  const name=document.getElementById("customerName").value.trim();
  const phone=document.getElementById("customerPhone").value.trim();
  const email=document.getElementById("customerEmail").value.trim();
  const address=document.getElementById("customerAddress").value.trim();
  if(name.length<3){fieldError("customerName","nameError","Nama minimal 3 karakter.");valid=false;}
  if(!/^[0-9]{10,15}$/.test(phone)){fieldError("customerPhone","phoneError","Masukkan 10–15 angka.");valid=false;}
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){fieldError("customerEmail","emailError","Format email belum benar.");valid=false;}
  if(address.length<8){fieldError("customerAddress","addressError","Alamat minimal 8 karakter.");valid=false;}
  return valid;
}
document.addEventListener("DOMContentLoaded",()=>{
  renderCheckout();renderOrderHistory();
  document.getElementById("checkoutItems").addEventListener("click",(event)=>{
    const button=event.target.closest("[data-qty]");if(!button)return;
    const cart=getCart(),item=cart.find((entry)=>entry.id===Number(button.dataset.id)&&entry.variant===button.dataset.variant);
    if(!item)return;
    if(button.dataset.qty==="plus")item.quantity++;
    else if(button.dataset.qty==="minus")item.quantity--;
    else if(button.dataset.qty==="remove")item.quantity=0;
    saveCart(cart.filter((entry)=>entry.quantity>0));renderCheckout();
  });
  document.getElementById("checkoutForm").addEventListener("submit",(event)=>{
    event.preventDefault();
    if(!getCart().length){showToast("Bag masih kosong. Pilih produk terlebih dahulu.");return;}
    if(!validateOrder()){document.getElementById("formStatus").textContent="Periksa kembali data yang bertanda merah.";return;}
    const cart=getCart(),subtotal=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);
    const order={
      orderId:`SB-${Date.now().toString().slice(-8)}`,date:new Date().toLocaleString("id-ID"),
      customerName:document.getElementById("customerName").value.trim(),
      phone:document.getElementById("customerPhone").value.trim(),
      email:document.getElementById("customerEmail").value.trim(),
      address:document.getElementById("customerAddress").value.trim(),
      note:document.getElementById("orderNote").value.trim(),
      paymentMethod:document.querySelector('input[name="paymentMethod"]:checked').value,
      items:cart,subtotal,shipping:SHIPPING_COST,total:subtotal+SHIPPING_COST
    };
    const orders=JSON.parse(localStorage.getItem(ORDER_KEY))||[];orders.push(order);
    localStorage.setItem(ORDER_KEY,JSON.stringify(orders));localStorage.removeItem(CART_KEY);
    updateCartCount();renderCheckout();renderOrderHistory();
    document.getElementById("receiptDetails").innerHTML=`<div><span>ORDER ID</span><b>${order.orderId}</b></div><div><span>NAME</span><b>${order.customerName}</b></div><div><span>PAYMENT</span><b>${order.paymentMethod}</b></div><div><span>TOTAL</span><b>${formatRupiah(order.total)}</b></div>`;
    document.getElementById("successModal").classList.remove("hidden");
    document.getElementById("checkoutForm").reset();document.getElementById("formStatus").textContent="";
  });
  document.getElementById("closeSuccessModal").addEventListener("click",()=>document.getElementById("successModal").classList.add("hidden"));
  document.getElementById("clearHistoryButton").addEventListener("click",()=>{
    const orders=JSON.parse(localStorage.getItem(ORDER_KEY))||[];
    if(!orders.length){showToast("Belum ada riwayat pesanan.");return;}
    if(confirm("Hapus semua riwayat pesanan?")){localStorage.removeItem(ORDER_KEY);renderOrderHistory();showToast("Riwayat pesanan dihapus.");}
  });
});
