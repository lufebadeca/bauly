"use client";

import { useState } from "react";
import { Search, MessageCircleQuestion, Mail } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type FaqItem = {
  id: string;
  question: string;
  answer: string;
  category: string;
};

const faqData: FaqItem[] = [
  {
    id: "0",
    question: "¿Cómo puedo crear una cuenta en Triasure?",
    answer: "Para crear una cuenta, haz clic en 'Registrarse' en la esquina superior derecha de la página de inicio. Deberás ingresar tu correo electrónico, una contraseña y aceptar los términos y condiciones.",
    category: "my account and profile",
  },
  {
    id: "1",
    question: "¿Cómo puedo restablecer mi contraseña?",
    answer: "Puedes restablecer tu contraseña haciendo clic en '¿Olvidaste tu contraseña?' en la página de inicio de sesión. Te enviaremos un correo electrónico con instrucciones para crear una nueva contraseña.",
    category: "my account and profile",
  },
  {
    id: "2",
    question: "¿Cómo edito la información de mi perfil?",
    answer: "Ve a la página de tu perfil haciendo clic en tu nombre de usuario en la barra de navegación. Una vez allí, haz clic en el botón 'Editar Perfil' para cambiar tu nombre, biografía, foto de perfil y otra información personal.",
    category: "my account and profile",
  },
  {
    id: "3",
    question: "¿Cómo puedo cerrar mi cuenta?",
    answer: "Si deseas cerrar tu cuenta, por favor, contacta a nuestro equipo de soporte a través de Gabolandi02@gmail.com.",
    category: "my account and profile",
  },
  {
    id: "4",
    question: "¿Cómo actualizo mi información de pago?",
    answer: "Puedes actualizar tu información de pago en la sección 'Métodos de pago' de tu perfil. Allí podrás agregar, editar o eliminar métodos de pago según sea necesario.",
    category: "services and subscriptions",
  },
  {
    id: "5",
    question: "¿Cómo puedo ver mis servicios adquiridos?",
    answer: "En tu panel de control, encontrarás una sección llamada 'Servicios Adquiridos' donde se listan todos los servicios que has comprado.",
    category: "services and subscriptions",
  },
  {
    id: "6",
    question: "¿Cómo funciona la suscripción Premium?",
    answer: "La suscripción Premium te ofrece más espacio de almacenamiento, funciones exclusivas, soporte prioritario. Puedes adquirirla y gestionar sus detalles desde la sección 'Estado de la Suscripción' en tu panel de control.",
    category: "services and subscriptions",
  },
  {
    id: "7",
    question: "¿Cómo puedo renovar mi suscripción?",
    answer: "Tu suscripción se renovará automáticamente al finalizar el período, a menos que la canceles. Si necesitas renovarla manualmente, puedes hacerlo desde la sección 'Estado de la Suscripción' en tu panel.",
    category: "services and subscriptions",
  },
  {
    id: "8",
    question: "¿Puedo cancelar mi suscripción en cualquier momento?",
    answer: "Sí, puedes cancelar tu suscripción en cualquier momento. La cancelación se hará efectiva al final del ciclo de facturación actual. Puedes gestionar esta opción desde tu panel de control.",
    category: "services and subscriptions",
  },
  {
    id: "9",
    question: "¿Qué tipo de artículos puedo subir a la plataforma?",
    answer: "Puedes subir imágenes, videos, documentos, coleccionables digitales. Asegúrate de que el contenido cumpla con nuestras políticas de uso.",
    category: "features",
  },
  {
    id: "10",
    question: "¿Cómo subo un nuevo artículo?",
    answer: "En tu perfil o en la barra de navegación superior, haz clic en el botón 'Cargar artículo'. Sigue los pasos para seleccionar tu archivo, la IA realiza un analisis y te brindara la informacion, por suspuesto eres libre de modificarla a tu gusto.",
    category: "features",
  },
  {
    id: "11",
    question: "¿Cómo creo una nueva colección?",
    answer: "Al momento de cargar un nuevo articulo, puedes modificar la categoria a la que pertenece, al subir un articulo por primera vez en una categoria se creara la colección.",
    category: "features",
  },
  {
    id: "12",
    question: "¿Puedo editar o eliminar mis artículos y colecciones?",
    answer: "Sí, puedes gestionar tus artículos y colecciones desde tu página de perfil. Simplemente selecciona el artículo o la colección que deseas modificar y haz clic en el ícono de 'Editar' o 'Eliminar'.",
    category: "features",
  },
  {
    id: "13",
    question: "¿Dónde puedo ver mis facturas?",
    answer: "Todas tus facturas se encuentran en la sección 'Facturas Recientes' de tu panel de control. Puedes descargar o ver el historial completo desde allí.",
    category: "billing",
  },
  {
    id: "14",
    question: "¿Cuáles son los métodos de pago aceptados?",
    answer: "Aceptamos tarjetas de crédito y débito (Visa, Mastercard, American Express), PayPal y transferencias bancarias. Algunos métodos pueden variar según tu ubicación.",
    category: "billing",
  },
  {
    id: "15",
    question: "¿Qué hago si hay un problema con un pago?",
    answer: "Si tienes un problema con un pago, por favor, verifica que los datos de tu tarjeta sean correctos. Si el problema persiste, contacta a nuestro equipo de soporte para que podamos ayudarte a solucionarlo.",
    category: "billing",
  },
  {
    id: "16",
    question: "¿Cómo puedo cancelar mi suscripción?",
    answer: "Puedes cancelar tu suscripción en cualquier momento. La cancelación se hará efectiva al final del ciclo de facturación actual. Puedes gestionar esta opción desde tu panel de control.",
    category: "billing",
  },
  // Agrega más preguntas según sea necesario
];

const categories = [
  { id: "all", name: "Todas las categorías" },
  { id: "my account and profile", name: "Mi cuenta y perfil" },
  { id: "services and subscriptions", name: "Servicios y suscripciones" },
  { id: "features", name: "Cargar y Gestionar Artículos/Colecciones" },
  { id: "billing", name: "Facturación y Pagos" },
];

export default function FAQPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showEmail, setShowEmail] = useState(false);

  const filteredFaqs = faqData.filter((faq) => {
    const matchesSearch = faq.question
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" ||
      faq.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">¿Cómo podemos ayudarte?</h1>
        <p className="text-muted-foreground">
          Encuentra respuestas a las preguntas más frecuentes
        </p>
      </div>

      {/* Barra de búsqueda */}
      <div className="relative mb-8">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Buscar preguntas..."
          className="pl-10 h-12 text-base"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Categorías */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            onClick={() => setSelectedCategory(category.id)}
            className="rounded-full"
          >
            {category.name}
          </Button>
        ))}
      </div>

      {/* Lista de preguntas */}
      <div className="space-y-4 mb-12">
        {filteredFaqs.length > 0 ? (
          <Accordion type="single" collapsible className="w-full">
            {filteredFaqs.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id}>
                <AccordionTrigger className="text-left hover:no-underline">
                  <div className="flex items-center gap-3">
                    <MessageCircleQuestion className="h-5 w-5 text-primary" />
                    <span>{faq.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pl-10 text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              No se encontraron preguntas que coincidan con tu búsqueda.
            </p>
          </div>
        )}
      </div>

      {/* Sección de contacto */}
      <div className="bg-muted/50 rounded-lg p-8 text-center">
        <div className="max-w-md mx-auto">
          <h3 className="text-xl font-semibold mb-2">¿No encontraste lo que buscabas?</h3>
          <p className="text-muted-foreground mb-6">
            Nuestro equipo de soporte está aquí para ayudarte con cualquier pregunta que tengas.
          </p>
          <Button 
            className="gap-2" 
            onClick={() => setShowEmail(prev => !prev)}
          >
            <Mail className="h-4 w-4" />
            {showEmail ? 'Ocultar correo' : 'Contactar al soporte'}
          </Button>
          {showEmail && (
            <div className="mt-4 p-4 bg-background/80 dark:bg-background/90 rounded-lg border border-border/50 shadow-sm transition-all duration-300 ease-in-out">
              <div className="flex items-center justify-center gap-2">
                <Mail className="h-5 w-5 text-primary" />
                <span className="text-base font-medium text-foreground/90">Gabolandi02@gmail.com</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Te responderemos en un plazo máximo de 24 horas.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}