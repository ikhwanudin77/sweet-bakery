
document.addEventListener("DOMContentLoaded",()=>{
  const grid=document.getElementById("productGrid");
  const search=document.getElementById("searchInput");
  const count=document.getElementById("resultCount");
  const empty=document.getElementById("emptyState");
  const filterButtons=document.querySelectorAll(".filter-button");
  let activeCategory="Semua";

  // Mengambil kategori dari query URL saat kategori dipilih dari halaman beranda.
  const requestedCategory=new URLSearchParams(window.location.search).get("category");
  if(requestedCategory&&["Roti","Pastry","Kue"].includes(requestedCategory)){
    activeCategory=requestedCategory;
    filterButtons.forEach((button)=>{
      button.classList.toggle("active",button.dataset.category===requestedCategory);
    });
  }

  function renderCatalog(){
    const keyword=search.value.trim().toLowerCase();
    const filtered=PRODUCTS.filter((product)=>{
      const categoryMatch=activeCategory==="Semua"||product.category===activeCategory;
      const keywordMatch=product.name.toLowerCase().includes(keyword)||product.description.toLowerCase().includes(keyword);
      return categoryMatch&&keywordMatch;
    });
    count.textContent=`${String(filtered.length).padStart(2,"0")} ITEMS / MENU`;
    empty.classList.toggle("hidden",filtered.length>0);
    $("#productGrid").stop(true,true).fadeTo(100,0,function(){
      grid.innerHTML=filtered.map((product)=>createProductCard(product)).join("");
      $(this).fadeTo(180,1);
    });
  }
  $("#searchInput").on("input",renderCatalog);
  filterButtons.forEach((button)=>button.addEventListener("click",()=>{
    filterButtons.forEach((item)=>item.classList.remove("active"));
    button.classList.add("active"); activeCategory=button.dataset.category; renderCatalog();
  }));
  renderCatalog();
});
