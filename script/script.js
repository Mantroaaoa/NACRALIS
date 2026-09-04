function changeHeart(ikon){
    heart = document.querySelector('.productHeart')
    ikon.classList.toggle("productHeart")
    ikon.classList.toggle("productRedHeart")
}

function backModel(model){
    cardModel = document.querySelector('.productModel')
    model.setAttribute("camera-orbit", "-160deg 80deg 100%")
}

window.addEventListener('scroll', function(){
    const nav = document.querySelector('nav')
    const navLink = document.querySelectorAll('.navLink')
    if(window.scrollY >= 10){
        nav.classList.add ('navScrolled')
        navLink.classList.add ('navLinkScrolled')
        console.log('woi')
    }else{
        nav.classList.remove ('navScrolled')
        navLink.classList.remove ('navLinkScrolled')
    }
})
