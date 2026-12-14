const CART_KEY = "sweetBakeryCartV2";
const ORDER_KEY = "sweetBakeryOrdersV2";

document.addEventListener("error",(event)=>{
  const image=event.target;
  if(image instanceof HTMLImageElement && image.dataset.fallback && !image.dataset.fallbackUsed){
    image.dataset.fallbackUsed="true";
    image.src=image.dataset.fallback;
  }
},true);

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(amount);
}
function getCart() { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
function saveCart(cart) { localStorage.setItem(CART_KEY,JSON.stringify(cart)); updateCartCount(); }
function updateCartCount() {
  const count=getCart().reduce((sum,item)=>sum+item.quantity,0);
  document.querySelectorAll("#cartCount").forEach((node)=>node.textContent=count);
}
function showToast(message) {
  const toast=document.getElementById("toast"); if(!toast)return;
  toast.textContent=message; toast.classList.add("show");
  clearTimeout(showToast.timer); showToast.timer=setTimeout(()=>toast.classList.remove("show"),2500);
}
function createProductCard(product,featured=false) {
  const options=product.variant.map((variant)=>`<option value="${variant}">${variant}</option>`).join("");
  return `<article class="goods-card tone-${product.tone}">
    <div class="goods-card-visual"><img src="${product.image}" alt="${product.name}" loading="lazy"><span class="goods-card-tag">${product.tag}</span><span class="goods-card-index">0${product.id}</span></div>
    <div class="goods-card-info"><div class="goods-card-meta"><span>${product.category.toUpperCase()}</span><b>${formatRupiah(product.price)}</b></div><h3>${product.name}</h3>
    ${featured?`<button class="card-add" type="button" data-add-id="${product.id}">ADD TO BAG <span>↗</span></button>`:`<p>${product.description}</p><div class="goods-card-actions"><label class="sr-only" for="variant-${product.id}">Pilih varian ${product.name}</label><select id="variant-${product.id}" data-variant-id="${product.id}">${options}</select><button class="card-add" type="button" data-add-id="${product.id}">ADD +</button></div>`}
    </div></article>`;
}
function addToCart(productId,variant=null) {
  const product=PRODUCTS.find((item)=>item.id===Number(productId)); if(!product)return;
  const selected=variant||product.variant[0]; const cart=getCart();
  const existing=cart.find((item)=>item.id===product.id&&item.variant===selected);
  if(existing)existing.quantity+=1;
  else cart.push({id:product.id,name:product.name,price:product.price,image:product.image,variant:selected,quantity:1});
  saveCart(cart); showToast(`${product.name} masuk ke bag!`);
}
function renderFeaturedProducts() {
  const target=document.getElementById("featuredProducts"); if(!target)return;
  target.innerHTML=PRODUCTS.slice(0,3).map((item)=>createProductCard(item,true)).join("");
}
document.addEventListener("click",(event)=>{
  const button=event.target.closest("[data-add-id]"); if(!button)return;
  const id=button.dataset.addId; const variantSelect=document.querySelector(`[data-variant-id="${id}"]`);
  addToCart(id,variantSelect?variantSelect.value:null);
});
document.addEventListener("DOMContentLoaded",()=>{
  updateCartCount(); renderFeaturedProducts();
  const toggle=document.getElementById("menuToggle"), links=document.getElementById("navLinks");
  if(toggle&&links)toggle.addEventListener("click",()=>{
    const opened=links.classList.toggle("open"); toggle.setAttribute("aria-expanded",String(opened));
    toggle.textContent=opened?"×":"＋";
  });
});
