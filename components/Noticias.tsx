'use client'
import React from 'react'
import Image from 'next/image'
import Wrapper from '@/components/ui/Wrapper'
import Link from 'next/link'

import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Pagination, Autoplay } from 'swiper/modules'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

export default function NoticiasSection() {
    // const noticias= [
    //   {
    //     id: 1,
    //     title: "Producto 1",
    //     price: 99.99,
    //     imageUrl: "/cat-toys.jpg",
    //     discount: 20, // opcional
    //     isNew: true,  // opcional
    //     link: "/"
    //   }
    // //   },
    // //   {
    // //     id: 2,
    // //     title: "Producto 2",
    // //     price: 90.99,
    // //     imageUrl: "/bauly-fondo-rojo.png",
    // //     discount: 25, // opcional
    // //     isNew: true,  // opcional
    // //     link: "/"
    // //   },
    // //   {
    // //     id: 3,
    // //     title: "Producto 3",
    // //     price: 67.99,
    // //     imageUrl: "/cat-action.jpg",
    // //     discount: 40, // opcional
    // //     isNew: true, // opcional
    // //     link: "/"
    // //   },
    // //   {
    // //     id: 4,
    // //     title: "Producto 4",
    // //     price: 59.99,
    // //     imageUrl: "/cat-comics.jpg",
    // //     discount: 15, // opcional
    // //     isNew: true,  // opcional
    // //     link: "/"
    // //   },
    // //   {
    // //     id: 5,
    // //     title: "Producto 5",
    // //     price: 99.99,
    // //     imageUrl: "/cd shak.png",
    // //     discount: 10, // opcional
    // //     isNew: true,  // opcional
    // //     link: "/"
    // //   },
    // //   {
    // //     id: 6,
    // //     title: "Producto 6",
    // //     price: 99.99,
    // //     imageUrl: "/hero-bg.jpg",
    // //     discount: 10, // opcional
    // //     isNew: true,  // opcional
    // //     link: "/"
    // //   }
    //   // más productos...
    // ]
   const noticias=[
    {
        "id": 1,
        "image": "/bauly2.png",
        "titulo": "Zona Cero",
        "descripcion": "Tech Caribe Fest: el festival que trae la variedad de la tecnología en el Caribe",
        "link": "https://zonacero.com/sociales/tech-caribe-fest-el-festival-que-trae-la-variedad-de-la-tecnologia-en-el-caribe"
    },
    {
        "id": 2,
        "image": "/bauly-fondo-rojo.png",
        "titulo": "La libertad",
        "descripcion": "Atlántico vive el Tech Caribe Fest 2025, la gran cita tecnológica del Caribe",
        "link": "https://diariolalibertad.com/sitio/2025/09/12/atlantico-vive-el-tech-caribe-fest-2025-la-gran-cita-tecnologica-del-caribe/"
    },
    {
        "id": 3,
        "image": "/cat-action.jpg",
        "titulo": "Alternativa Caribe",
        "descripcion": "Vuelve Tech Caribe Fest, evento que proyecta al Atlántico como nuevo epicentro tecnológico.",
        "link": "https://alternativacaribe.info/2025/09/12/vuelve-tech-caribe-fest-evento-que-proyecta-al-atlantico-como-nuevo-epicentro-tecnologico/"
        
    },
    {
        "id": 4,
        "image": "/cd shak.png", 
        "titulo": "Notas de actualidad",
        "descripcion": "Vuelve Tech Caribe Fest, evento que proyecta al Atlántico como nuevo epicentro tecnológico",
        "link": "https://notasdeactualidad.com/vuelve-tech-caribe-fest-evento-que-proyecta-al-atlantico-como-nuevo-epicentro-tecnologico/"
    },
    {
        "id": 5,
        "image": "/hero-bg.jpg",
        "titulo": "Gobernación del Atlántico",
        "descripcion": "Vuelve Tech Caribe Fest, evento que proyecta al Atlántico como nuevo epicentro tecnológico",
        "link": "https://www.atlantico.gov.co/index.php/noticias/prensa-tic/26610-vuelve-tech-caribe-fest-evento-que-proyecta-al-atlantico-como-nuevo-epicentro-tecnologico"
    },
    {
        "id": 6,
        "image": "/cd shak.png", 
        "titulo": "Cuidmedia",
        "descripcion": "Tech Caribe Fest 2025 reunirá a más de 4.000 asistentes en la Plaza de la Paz",
        "link": "https://www.cuidmedia.com/tech-caribe-fest-2025-reunira-a-mas-de-4-000-asistentes-en-la-plaza-de-la-paz/"
    },
    {
        "id": 7,
        "image": "/bauly-fondo-rojo.png",
        "titulo": "Universal noticias",
        "descripcion": "Vuelve Tech Caribe Fest",
        "link": "https://universalnoticias.co/vuelve-tech-caribe-fest/" 
    },
    {
        "id": 8,
        "image": "/noticias/2025/adn.webp",
        "titulo": "Diario ADN",
        "descripcion": "Barranquilla será sede del Tech Caribe Fest 2025 con apoyo de Google",
        "link": "https://www.diarioadn.co/noticias/barranquilla-sera-sede-del-tech-caribe-fest-2025-con-apoyo-de-google+articulo+69700"
    },
    {
        "id": 9,
        "image": "/hero-bg.jpg", 
        "titulo": "El Heraldo",
        "descripcion": "Regresa el Tech Caribe Fest 2025 a Barranquilla con Google como aliado",
        "link": "https://www.elheraldo.co/atlantico/2025/09/07/regresa-el-tech-caribe-fest-2025-a-barranquilla-con-google-como-aliado/"
        
    }
        
    ]

    return (
        <div className="bg-white text-black py-14">
            <Wrapper styles="max-w-6xl w-full">
                <h2 className="text-3xl md:text-5xl font-bold text-center text-black mb-12 tracking-tight leading-snug">
                    Reconocimientos en prensa
                </h2>


                <Swiper
                    modules={[Navigation, Pagination, Autoplay]}
                    navigation
                    pagination={{ clickable: true }}
                    autoplay={{ delay: 5000, disableOnInteraction: false }}
                    spaceBetween={20}
                    slidesPerView="auto"  // Cambiado a "auto" para que el ancho sea flexible
                    breakpoints={{
                        320: { 
                            slidesPerView: 1.1,  // Muestra un poco del siguiente slide
                            spaceBetween: 16
                        },
                        640: { 
                            slidesPerView: 1.5,
                            spaceBetween: 20
                        },
                        768: { 
                            slidesPerView: 2.1,
                            spaceBetween: 20
                        },
                        1024: { 
                            slidesPerView: 3,
                            spaceBetween: 24
                        },
                    }}
                    className="w-full pb-10 px-4"  // Añadido px-4 para espaciado en móviles
                >
                    {noticias.map((noticia) => (
                        <SwiperSlide 
                            key={noticia.id}
                            className="!w-[85%] sm:!w-[45%] lg:!w-[30%] xl:!w-[23%]"  // Control manual del ancho
                        >
                            <div className="h-full">
                                <Image
                                    src={noticia.image}
                                    alt={`Noticia: ${noticia.titulo}`}
                                    width={400}
                                    height={300}
                                    className="w-full h-64 object-cover"
                                />
                                <div className="p-4 flex flex-col gap-2 flex-grow">
                                    <h3 className="text-lg font-semibold text-blue-700">
                                        {noticia.titulo}
                                    </h3>
                                    <p className="text-sm text-gray-700">{noticia.descripcion}</p>
                                    <Link
                                        href={noticia.link}
                                        target="_blank"
                                        className="text-blue-500 underline text-sm mt-auto"
                                    >
                                        Leer más →
                                    </Link>
                                </div>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
                <style jsx global>{`
                .swiper-pagination {
                    margin-top: 2rem !important; /* Ajusta el valor según lo que necesites */
                    position: static !important;
                }
                .swiper-button-next,
                .swiper-button-prev {
                    top: 50% !important;
                    transform: translateY(-50%);
                    background: #fff;
                    color: #1a1cc0;
                    border-radius: 9999px;
                    box-shadow: 0 2px 8px #0002;
                    width: 44px;
                    height: 44px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 20;
                }
                .swiper-button-next {
                    right: 0 !important;
                }
                .swiper-button-prev {
                    left: 0 !important;
                }
                .swiper-button-next:after,
                .swiper-button-prev:after {
                    font-size: 1.5rem !important;
                    font-weight: bold;
                }
            `}</style>
            </Wrapper>
        </div>
    )
}
