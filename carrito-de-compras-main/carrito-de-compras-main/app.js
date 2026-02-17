const templateCard = document.getElementById('template-card').content
const templateCarrito = document.getElementById('template-carrito').content
const templateFooter = document.getElementById('template-footer').content
const items = document.getElementById('items')
const cards = document.getElementById('cards')
const footer = document.getElementById('footer')
const fragment = document.createDocumentFragment()
let carrito = {}

document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    if(localStorage.getItem('carrito')){
        carrito = JSON.parse(localStorage.getItem('carrito'))
        llenarCarrito();
    }
});

// Capturar clics en los botones de aumentar/disminuir del carrito
items.addEventListener('click', (e) => {
    const id = e.target.dataset.id
    if(e.target.classList.contains('btn-info')) {
        const producto = carrito[id]
        producto.cantidad++
        carrito[id] = {...producto}
        llenarCarrito();
    }
    if(e.target.classList.contains('btn-danger')) {
        const producto = carrito[id]
        producto.cantidad--
        if(producto.cantidad === 0) { 
            delete carrito[id]
        } else {
            carrito[id] = {...producto}
        }
        llenarCarrito()
    }
    e.stopPropagation();
});

const fetchData = async() => {
    try {
        const res = await fetch('./listaProductos.json')
        const data = await res.json();
        pintarCards(data)
    } catch (err) {
        console.log("Error cargando el JSON:", err)
    }
}

const pintarCards = (data) => {
    data.forEach(producto => {
        templateCard.querySelector('h5').textContent = producto.title
        templateCard.querySelector('span').textContent = producto.precio
        templateCard.querySelector('img').setAttribute('src', producto.thumbnailUrl)
        templateCard.querySelector('.btn-dark').dataset.id = producto.id
        
        const clone = templateCard.cloneNode(true)
        fragment.appendChild(clone)
    })
    cards.appendChild(fragment)
}

cards.addEventListener('click', e => {
    addCarrito(e)
})

const addCarrito = (e) => {
    if(e.target.classList.contains('btn-dark')) {
        // Enviamos el div de la tarjeta completa para capturar datos
        setCarrito(e.target.parentElement)
    }
    e.stopPropagation()
}

const setCarrito = (objeto) => {
    const producto = {
        id: objeto.querySelector('.btn-dark').dataset.id,
        title: objeto.querySelector('h5').textContent,
        // Limpiamos el precio para asegurar que sea un número
        precio: parseInt(objeto.querySelector('span').textContent),
        cantidad : 1
    }

    if(carrito.hasOwnProperty(producto.id)){
        producto.cantidad = carrito[producto.id].cantidad + 1
    }
    carrito[producto.id] = {...producto}
    llenarCarrito()
}

const llenarCarrito = () => {
    items.innerHTML = ''
    Object.values(carrito).forEach(producto => {
        templateCarrito.querySelector('th').textContent = producto.id
        templateCarrito.querySelectorAll('td')[0].textContent = producto.title
        templateCarrito.querySelectorAll('td')[1].textContent = producto.cantidad
        templateCarrito.querySelector('.btn-info').dataset.id = producto.id
        templateCarrito.querySelector('.btn-danger').dataset.id = producto.id
        templateCarrito.querySelector('span').textContent = producto.cantidad * producto.precio

        const clone2 = templateCarrito.cloneNode(true)
        fragment.appendChild(clone2)
    })
    items.appendChild(fragment)
    pintarFooter();

    localStorage.setItem('carrito', JSON.stringify(carrito));
}

const pintarFooter = () => {
    footer.innerHTML = ''
    if(Object.keys(carrito).length === 0) {
        footer.innerHTML = `
        <th scope="row" colspan="5" class="text-center">¡Carrito vacío - comience a comprar!</th>`
        return
    }

    const totalCantidadProductos = Object.values(carrito).reduce((acc, {cantidad}) => acc + cantidad, 0)
    const totalPrecioProductos = Object.values(carrito).reduce((acc, {precio, cantidad}) => acc + (cantidad * precio), 0)

    templateFooter.querySelectorAll('td')[0].textContent = totalCantidadProductos
    templateFooter.querySelector('span').textContent = totalPrecioProductos

    const clone3 = templateFooter.cloneNode(true);
    fragment.appendChild(clone3);
    footer.appendChild(fragment);

    const botonVaciarCarrito = document.getElementById('vaciar-carrito')
    botonVaciarCarrito.addEventListener('click', () => {
        carrito = {}
        llenarCarrito()
    })
}