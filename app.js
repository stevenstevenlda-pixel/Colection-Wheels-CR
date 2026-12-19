const productos = [
  {id:1,nombre:'Hot Wheels deportivo clásico',escala:'1:64',precio:2500,icono:'🏎️'},
  {id:2,nombre:'Hot Wheels edición especial',escala:'1:64',precio:4500,icono:'🚗'},
  {id:3,nombre:'Modelo de colección premium',escala:'1:64',precio:6500,icono:'🏁'},
  {id:4,nombre:'Deportivo a escala',escala:'1:32',precio:9500,icono:'🚙'},
  {id:5,nombre:'Superdeportivo de exhibición',escala:'1:24',precio:18000,icono:'🏎️'},
  {id:6,nombre:'Clásico de colección',escala:'1:18',precio:32000,icono:'🚘'}
];
const formato = n => '₡' + n.toLocaleString('es-CR');
const catalogo = document.getElementById('catalogo');
const items = document.getElementById('items');
const total = document.getElementById('total');
const count = document.getElementById('count');
const notice = document.getElementById('notice');
let pedido = {};
try {
  const guardado = JSON.parse(localStorage.getItem('cw_pedido') || '{}');
  if (guardado && typeof guardado === 'object' && !Array.isArray(guardado)) {
    for (const [id, cantidad] of Object.entries(guardado)) {
      if (productos.some(p => String(p.id) === id) && Number.isInteger(cantidad) && cantidad > 0 && cantidad <= 99) pedido[id] = cantidad;
    }
  }
} catch (_) { pedido = {}; }
function guardar() {
  try { localStorage.setItem('cw_pedido', JSON.stringify(pedido)); }
  catch (_) { notice.textContent = 'No se pudo guardar el pedido en este navegador.'; }
}
function dibujar() {
  const seleccionados = productos.filter(p => pedido[p.id]);
  items.innerHTML = seleccionados.length ? seleccionados.map(p => `<div class="line"><span>${p.nombre} × ${pedido[p.id]}</span><span>${formato(p.precio * pedido[p.id])} <button type="button" data-remove="${p.id}" aria-label="Quitar una unidad de ${p.nombre}">−</button></span></div>`).join('') : 'Todavía no has seleccionado carritos.';
  count.textContent = seleccionados.reduce((s,p) => s + pedido[p.id], 0);
  total.textContent = 'Total: ' + formato(seleccionados.reduce((s,p) => s + p.precio * pedido[p.id], 0));
}
catalogo.innerHTML = productos.map(p => `<article class="card"><div class="toy" aria-hidden="true">${p.icono}</div><h3>${p.nombre}</h3><p class="tag">Escala ${p.escala}</p><p class="price">${formato(p.precio)}</p><button type="button" data-add="${p.id}">Agregar al pedido</button></article>`).join('');
catalogo.addEventListener('click', e => {
  const boton = e.target.closest('[data-add]');
  if (!boton) return;
  const id = boton.dataset.add;
  if ((pedido[id] || 0) >= 99) { notice.textContent = 'Máximo 99 unidades por modelo.'; return; }
  pedido[id] = (pedido[id] || 0) + 1;
  guardar(); dibujar(); notice.textContent = 'Carrito agregado al pedido.';
});
items.addEventListener('click', e => {
  const boton = e.target.closest('[data-remove]');
  if (!boton) return;
  const id = boton.dataset.remove;
  pedido[id]--;
  if (pedido[id] <= 0) delete pedido[id];
  guardar(); dibujar();
});
document.getElementById('clear').addEventListener('click', () => {
  pedido = {}; guardar(); dibujar(); notice.textContent = 'Pedido vaciado.';
});
document.getElementById('send').addEventListener('click', () => {
  const seleccionados = productos.filter(p => pedido[p.id]);
  if (!seleccionados.length) { notice.textContent = 'Agrega al menos un carrito.'; return; }
  const suma = seleccionados.reduce((s,p) => s + p.precio * pedido[p.id], 0);
  const lineas = seleccionados.map(p => '- ' + p.nombre + ' (' + p.escala + ') x' + pedido[p.id] + ' = ' + formato(p.precio * pedido[p.id]));
  const mensaje = ['Hola, Colection Wheels CR. Quiero consultar disponibilidad de:', ...lineas, 'Total referencial: ' + formato(suma), '¿Me confirman disponibilidad y entrega?'].join('\n');
  window.open('https://wa.me/?text=' + encodeURIComponent(mensaje), '_blank', 'noopener,noreferrer');
  notice.textContent = 'Se abrió WhatsApp para elegir el contacto y enviar el mensaje.';
});
dibujar();
