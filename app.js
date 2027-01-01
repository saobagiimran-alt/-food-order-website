const WHATSAPP_PHONE = "996755698869"; // Укажите номер WhatsApp без плюса и пробелов.
const menu = [
 {name:"Напитки",items:[["Лимонад классический","Освежающий напиток",180],["Холодный чай","Чай со льдом",160],["Клубничный напиток","Фруктовый вкус",220]]},
 {name:"Горячее",items:[["Курица с рисом","Горячее блюдо",350],["Паста","Сытная порция",320],["Суп дня","Домашний суп",250]]},
 {name:"Холодное",items:[["Салат овощной","Свежие овощи",190],["Сэндвич","Сэндвич с начинкой",230],["Закуска","Лёгкая закуска",150]]},
 {name:"Сладкое",items:[["Чизкейк","Нежный десерт",220],["Брауни","Шоколадный десерт",180],["Мороженое","Порция мороженого",140]]}
];
let activeCategory=0;const cart=new Map();
const money=n=>new Intl.NumberFormat("ru-RU").format(n)+" сом";
const categories=document.querySelector("#categories"),products=document.querySelector("#products");
function renderCategories(){categories.innerHTML="";menu.forEach((c,i)=>{const b=document.createElement("button");b.className="category"+(i===activeCategory?" active":"");b.textContent=c.name;b.onclick=()=>{activeCategory=i;renderCategories();renderProducts()};categories.append(b)})}
function renderProducts(){products.innerHTML="";menu[activeCategory].items.forEach((item,i)=>{const card=document.createElement("article");card.className="product";card.innerHTML='<div class="product-art">Фото блюда</div><div class="product-info"><h3></h3><p></p><div class="product-bottom"><span class="price"></span><button class="add" type="button">+</button></div></div>';card.querySelector("h3").textContent=item[0];card.querySelector("p").textContent=item[1];card.querySelector(".price").textContent=money(item[2]);card.querySelector("button").onclick=()=>changeQty(activeCategory+"-"+i,1,{name:item[0],price:item[2]});products.append(card)})}
function changeQty(id,delta,data){const current=cart.get(id);if(!current&&delta>0)cart.set(id,{...data,qty:1});else if(current){current.qty+=delta;if(current.qty<=0)cart.delete(id)}renderCart()}
function total(){return [...cart.values()].reduce((s,x)=>s+x.price*x.qty,0)}
function renderCart(){const count=[...cart.values()].reduce((s,x)=>s+x.qty,0);document.querySelector("#cartBar").hidden=count===0;document.querySelector("#cartCount").textContent=count;document.querySelector("#cartTotal").textContent=money(total());document.querySelector("#modalTotal").textContent=money(total());const box=document.querySelector("#cartItems");box.innerHTML="";if(!cart.size){box.textContent="Корзина пока пуста.";return}for(const [id,x] of cart){const row=document.createElement("div");row.className="cart-row";const info=document.createElement("div");info.innerHTML="<strong></strong><small></small>";info.querySelector("strong").textContent=x.name;info.querySelector("small").textContent=money(x.price*x.qty);const q=document.createElement("div");q.className="quantity";const minus=document.createElement("button");minus.textContent="−";minus.onclick=()=>changeQty(id,-1);const num=document.createElement("span");num.textContent=x.qty;const plus=document.createElement("button");plus.textContent="+";plus.onclick=()=>changeQty(id,1);q.append(minus,num,plus);row.append(info,q);box.append(row)}}
function show(id){document.getElementById(id).hidden=false}function hide(id){document.getElementById(id).hidden=true}
document.querySelector("#cartBar").onclick=()=>show("cartModal");document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>hide(b.dataset.close));
document.querySelector("#checkoutButton").onclick=()=>{if(!cart.size)return;hide("cartModal");show("checkoutModal")};
const fulfillment=document.querySelector("#fulfillment");
const addressField=document.querySelector("#addressField");
const addressInput=document.querySelector('[name="address"]');
const checkoutForm=document.querySelector("#checkoutForm");
const submitButton=checkoutForm.querySelector('button[type="submit"]');
let orderSubmitting=false;

function updateAddressRequirement(){
  const delivery=fulfillment.value==="Доставка";
  addressField.hidden=!delivery;
  addressInput.required=delivery;
  if(!delivery) addressInput.value="";
}
fulfillment.addEventListener("change",updateAddressRequirement);
updateAddressRequirement();

checkoutForm.addEventListener("submit",e=>{
  e.preventDefault();
  if(orderSubmitting||!cart.size)return;

  updateAddressRequirement();
  if(!checkoutForm.reportValidity())return;
  if(fulfillment.value==="Доставка"&&!addressInput.value.trim()){
    addressInput.setCustomValidity("Укажите адрес доставки.");
    addressInput.reportValidity();
    addressInput.setCustomValidity("");
    return;
  }

  const phone=WHATSAPP_PHONE.replace(/\D/g,"");
  if(!/^\d{10,15}$/.test(phone)){
    alert("Не удалось отправить заказ: проверьте номер WhatsApp.");
    return;
  }

  const f=new FormData(checkoutForm);
  const lines=[...cart.values()].map(x=>x.name+" × "+x.qty+" — "+money(x.price*x.qty));
  const msg=[
    "Здравствуйте! Хочу оформить заказ:",
    ...lines,
    "Итого: "+money(total()),
    "Получение: "+f.get("fulfillment"),
    "Имя: "+String(f.get("name")).trim(),
    ...(f.get("fulfillment")==="Доставка"?["Адрес: "+String(f.get("address")).trim()]:[]),
    ...(f.get("comment")?["Комментарий: "+String(f.get("comment")).trim()]:[])
  ].join("\n");

  orderSubmitting=true;
  submitButton.disabled=true;
  submitButton.textContent="Переход в WhatsApp…";
  const whatsappUrl="https://wa.me/"+phone+"?text="+encodeURIComponent(msg);
  const fallback=document.querySelector("#whatsappFallback");
  fallback.href=whatsappUrl;
  fallback.hidden=false;
  // Открываем WhatsApp в новой вкладке: это надёжнее для мобильных браузеров,
  // а видимая ссылка остаётся запасным вариантом, если переход заблокирован.
  const whatsappTab=window.open(whatsappUrl,"_blank","noopener,noreferrer");
  if(!whatsappTab){
    fallback.textContent="Открыть заказ в WhatsApp";
    fallback.focus();
  }
});
renderCategories();renderProducts();renderCart();