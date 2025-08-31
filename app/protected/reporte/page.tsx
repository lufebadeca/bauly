"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

// Definir el tipo para los datos de estadísticas de usuario
interface EstadisticaUsuario {
  id: string;
  user_id: string;
  items_subidos: number;
  compartir_perfil: number;
  compartir_items: number;
  busqueda: number;
  inicios_sesion: number;
  clics_boton_premium: number;
  seguidores: number;
  seguidos: number;
  marketplace: number;
  carrito: number;
  fecha_actualizacion: string;
  // Agrega aquí otros campos que tenga tu tabla
}

// Definir el tipo para los datos de feedback
interface Feedback {
  id: string;
  user_id: string;
  experiencia: number;
  feedback: string;
  creado_en: string;
  // Agrega aquí otros campos que tenga tu tabla feedback
}

// Definir el tipo para los datos de feedback premium
interface FeedbackPremium {
  id: string;
  user_id: string;
  funcion_interes_principal: string;
  razon_interes_o_no: string;
  disposicion_a_pagar: string;
  prioridad_funcion: string;
  sugerencias_adicionales: string;
  email_contacto: string;
  fecha_envio: string;
}

const FEATURES = [
  'Acceso a análisis avanzados',
  'Plantillas personalizables',
  'Exportación de datos en múltiples formatos',
  'Integración con otras herramientas',
  'Soporte prioritario',
  'Almacenamiento ampliado',
  'Otra característica' // Agregado para manejar la opción "otro"
];

export default function ReportePage() {
  const [estadisticas, setEstadisticas] = useState<EstadisticaUsuario[]>([]);
  const [feedbackData, setFeedbackData] = useState<Feedback[]>([]);
  const [feedbackPromedio, setFeedbackPromedio] = useState<number>(0);
  const [premiumFeedbackData, setPremiumFeedbackData] = useState<FeedbackPremium[]>([]);
  const [totalUsuarios, setTotalUsuarios] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [premiumFeedbackLoading, setPremiumFeedbackLoading] = useState(false);
  const [premiumFeedbackError, setPremiumFeedbackError] = useState<string | null>(null);
  const supabase = createClient();
  const [vinilosEnVenta, setVinilosEnVenta] = useState<number>(0);
  const [loadingVinilos, setLoadingVinilos] = useState<boolean>(true);
  const [cartasEnVenta, setCartasEnVenta] = useState<number>(0);
  const [loadingCartas, setLoadingCartas] = useState<boolean>(true);
  const [librosEnVenta, setLibrosEnVenta] = useState<number>(0);
  const [loadingLibros, setLoadingLibros] = useState<boolean>(true);
  const [mangasEnVenta, setMangasEnVenta] = useState<number>(0);
  const [loadingMangas, setLoadingMangas] = useState<boolean>(true);
  const [otrosEnVenta, setOtrosEnVenta] = useState<number>(0);
  const [loadingOtros, setLoadingOtros] = useState<boolean>(true);
  const [totalEnVenta, setTotalEnVenta] = useState<number>(0);
  const [loadingTotal, setLoadingTotal] = useState<boolean>(true);
  // Nuevos estados para seguidores y seguidos
  const [totalRelacionesSeguimiento, setTotalRelacionesSeguimiento] = useState<number>(0);
  const [loadingFollows, setLoadingFollows] = useState<boolean>(true);

  // Función para obtener las estadísticas de la tabla
  const fetchEstadisticas = async () => {
    try {
      setLoading(true);
      
      // Obtener todos los registros de estadísticas
      const { data, error: supabaseError } = await supabase
        .from('estadisticas_usuario')
        .select('*');

      console.log('Datos de Supabase:', data); // Añadido para depuración

      if (supabaseError) {
        console.error('Error de Supabase:', supabaseError);
        throw supabaseError;
      }

      if (data) {
        console.log('Datos recibidos:', data); // Añadido para depuración
        console.log('Primer elemento:', data[0]); // Añadido para depuración
        
        // Calcular métricas agregadas
        const totalUsuarios = data.length;
        const totalItems = data.reduce((sum, item) => {
          console.log('Item actual:', item, 'total_elementos:', item.total_elementos); // Añadido para depuración
          return sum + (item.total_elementos || 0);
        }, 0);
        
        console.log('Total de items calculado:', totalItems); // Añadido para depuración
        
        setEstadisticas(data);
        console.log('=== DATOS DE ESTADÍSTICAS DE USUARIO ===');
        console.table(data);
        console.log('======================================');
      }
    } catch (err) {
      console.error('Error al obtener las estadísticas:', err);
      setError('Error al cargar las estadísticas');
    } finally {
      setLoading(false);
    }
  };

  const fetchTotalUsuarios = async () => {
    try {
      const { count, error } = await supabase
        .from('usuarios')
        .select('*', { count: 'exact', head: true });
      
      if (error) throw error;
      if (count !== null) setTotalUsuarios(count);
    } catch (error) {
      console.error('Error al obtener el total de usuarios:', error);
    }
  };

  // Función para obtener los datos de feedback
  const fetchFeedback = async () => {
    try {
      setFeedbackLoading(true);
      setFeedbackError(null);
      
      const { data, error: feedbackError } = await supabase
        .from('feedback')
        .select('*')
        .order('creado_en', { ascending: false });

      if (feedbackError) {
        console.error('Error al obtener feedback:', feedbackError);
        throw feedbackError;
      }

      if (data) {
        setFeedbackData(data);
        // Calcular el promedio de experiencia
        if (data.length > 0) {
          const suma = data.reduce((total, item) => total + (item.experiencia || 0), 0);
          const promedio = parseFloat((suma / data.length).toFixed(2));
          setFeedbackPromedio(promedio);
        }
      }
    } catch (err) {
      console.error('Error en fetchFeedback:', err);
      setFeedbackError('Error al cargar los comentarios');
    } finally {
      setFeedbackLoading(false);
    }
  };

  // Función para obtener los datos de feedback premium
  const fetchPremiumFeedback = async () => {
    try {
      setPremiumFeedbackLoading(true);
      setPremiumFeedbackError(null);
      
      const { data, error: premiumError } = await supabase
        .from('feedback_premium_features')
        .select('*')
        .order('fecha_envio', { ascending: false });

      if (premiumError) {
        console.error('Error al obtener feedback premium:', premiumError);
        throw premiumError;
      }

      if (data) {
        setPremiumFeedbackData(data);
      }
    } catch (err) {
      console.error('Error en fetchPremiumFeedback:', err);
      setPremiumFeedbackError('Error al cargar los comentarios premium');
    } finally {
      setPremiumFeedbackLoading(false);
    }
  };

  const countFeatures = (data: FeedbackPremium[]) => {
    const counts: Record<string, number> = {};
  
    // Inicializar contadores para características individuales
    FEATURES.forEach(feature => {
      counts[feature] = 0;
    });
  
    // Contar ocurrencias, incluyendo múltiples características
    data.forEach(item => {
      if (item.funcion_interes_principal) {
        // Dividir por comas y limpiar espacios en blanco
        const features = item.funcion_interes_principal
          .split(',')
          .map(f => f.trim())
          .filter(Boolean);
  
        // Contar cada característica individual
        features.forEach(feature => {
          // Si la característica no está en FEATURES, la agregamos
          if (!counts.hasOwnProperty(feature)) {
            counts[feature] = 0;
          }
          counts[feature]++;
        });
      }
    });
  
    return counts;
  };  

  // Función para obtener el conteo de vinilos en venta
  const fetchVinilosEnVenta = async () => {
    try {
      setLoadingVinilos(true);
      const { count, error } = await supabase
        .from('vinilos')
        .select('*', { count: 'exact', head: true })
        .eq('venta', true);

      if (error) throw error;
      
      setVinilosEnVenta(count || 0);
    } catch (error) {
      console.error('Error al obtener vinilos en venta:', error);
    } finally {
      setLoadingVinilos(false);
    }
  };

  // Función para obtener el conteo de cartas en venta
  const fetchCartasEnVenta = async () => {
    try {
      setLoadingCartas(true);
      const { count, error } = await supabase
        .from('cartas')
        .select('*', { count: 'exact', head: true })
        .eq('venta', true);

      if (error) throw error;
      
      setCartasEnVenta(count || 0);
    } catch (error) {
      console.error('Error al obtener cartas en venta:', error);
    } finally {
      setLoadingCartas(false);
    }
  };

  // Función para obtener el conteo de libros en venta
  const fetchLibrosEnVenta = async () => {
    try {
      setLoadingLibros(true);
      const { count, error } = await supabase
        .from('libros')
        .select('*', { count: 'exact', head: true })
        .eq('venta', true);

      if (error) throw error;
      
      setLibrosEnVenta(count || 0);
    } catch (error) {
      console.error('Error al obtener libros en venta:', error);
    } finally {
      setLoadingLibros(false);
    }
  };

  // Función para obtener el conteo de mangas en venta
  const fetchMangasEnVenta = async () => {
    try {
      setLoadingMangas(true);
      const { count, error } = await supabase
        .from('mangas')
        .select('*', { count: 'exact', head: true })
        .eq('venta', true);

      if (error) throw error;
      
      setMangasEnVenta(count || 0);
    } catch (error) {
      console.error('Error al obtener mangas en venta:', error);
    } finally {
      setLoadingMangas(false);
    }
  };

  // Función para obtener el conteo de otros artículos en venta
  const fetchOtrosEnVenta = async () => {
    try {
      setLoadingOtros(true);
      const { count, error } = await supabase
        .from('otros')
        .select('*', { count: 'exact', head: true })
        .eq('venta', true);

      if (error) throw error;
      
      setOtrosEnVenta(count || 0);
    } catch (error) {
      console.error('Error al obtener otros artículos en venta:', error);
    } finally {
      setLoadingOtros(false);
    }
  };

  // Efecto para calcular el total cuando cambian los contadores individuales
  useEffect(() => {
    if (!loadingVinilos && !loadingCartas && !loadingLibros && !loadingMangas && !loadingOtros) {
      const total = vinilosEnVenta + cartasEnVenta + librosEnVenta + mangasEnVenta + otrosEnVenta;
      setTotalEnVenta(total);
      setLoadingTotal(false);
    }
  }, [vinilosEnVenta, cartasEnVenta, librosEnVenta, mangasEnVenta, otrosEnVenta, 
      loadingVinilos, loadingCartas, loadingLibros, loadingMangas, loadingOtros]);

  // Función para obtener estadísticas de seguidores y seguidos
  const fetchFollowStats = async () => {
    try {
      setLoadingFollows(true);
      
      // Obtener el conteo total de relaciones de seguimiento
      const { count: totalRelaciones, error: errorTotal } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true });

      if (errorTotal) {
        console.error('Error al obtener estadísticas de follows:', errorTotal);
        return;
      }

      // Usamos el mismo valor para ambos ya que representan el total de relaciones
      setTotalRelacionesSeguimiento(totalRelaciones || 0);
    } catch (error) {
      console.error('Error inesperado al obtener estadísticas de follows:', error);
    } finally {
      setLoadingFollows(false);
    }
  };

  // Modificar el useEffect inicial para cargar todos los datasets
  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([
          fetchEstadisticas(),
          fetchFeedback(),
          fetchPremiumFeedback(),
          fetchTotalUsuarios(),
          fetchVinilosEnVenta(),
          fetchCartasEnVenta(),
          fetchLibrosEnVenta(),
          fetchMangasEnVenta(),
          fetchOtrosEnVenta(),
          fetchFollowStats()
        ]);
      } catch (err) {
        console.error('Error al cargar datos:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const featureCounts = countFeatures(premiumFeedbackData);
  // Después de featureCounts
  const totalSelections = Object.values(featureCounts).reduce((sum, count) => sum + count, 0);
  const allFeatures = Array.from(
    new Set([
      ...FEATURES,
      ...premiumFeedbackData.flatMap(item => 
        item.funcion_interes_principal 
          ? item.funcion_interes_principal
              .split(',')
              .map(f => f.trim())
              .filter(Boolean)
          : []
      )
    ])
  ).filter(Boolean);
  return (
    <div className="container mx-auto px-4 py-8">
      <article className="mb-8 p-6 bg-white dark:bg-dark-card rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-6 text-foreground dark:text-dark-foreground">Paleta de colores</h1>
        
        <h2 className="text-xl font-semibold mb-4 text-foreground dark:text-dark-foreground">Tema Claro</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {/* Color Primario */}
          <div className="p-4 rounded-lg border dark:border-dark-border">
            <div className="h-20 rounded mb-2 bg-primary"></div>
            <p className="font-medium text-foreground dark:text-dark-foreground">Primario</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">bg-primary</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">#ED1C24</p>
          </div>
          
          {/* Color Secundario */}
          <div className="p-4 rounded-lg border dark:border-dark-border">
            <div className="h-20 rounded mb-2 bg-secondary"></div>
            <p className="font-medium text-foreground dark:text-dark-foreground">Secundario</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">bg-secondary</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">#FF6B6B</p>
          </div>
          
          {/* Color de Fondo */}
          <div className="p-4 rounded-lg border dark:border-dark-border">
            <div className="h-20 rounded mb-2 bg-neutral border"></div>
            <p className="font-medium text-foreground dark:text-dark-foreground">Neutral</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">bg-neutral</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">#FFFFFF</p>
          </div>

          {/* Color de muted */}
          <div className="p-4 rounded-lg border dark:border-dark-border">
            <div className="h-20 rounded mb-2 bg-muted"></div>
            <p className="font-medium text-foreground dark:text-dark-foreground">Muted</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">bg-muted</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">#F5F5F5</p>
          </div>

          {/* Color de text_primary */}
          <div className="p-4 rounded-lg border dark:border-dark-border">
            <div className="h-20 rounded mb-2 bg-text_primary"></div>
            <p className="font-medium text-foreground dark:text-dark-foreground">Text Primary</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">bg-text_primary</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">#E0E0E0</p>
          </div>

          {/* Color de text_secondary */}
          <div className="p-4 rounded-lg border dark:border-dark-border">
            <div className="h-20 rounded mb-2 bg-text_secondary"></div>
            <p className="font-medium text-foreground dark:text-dark-foreground">Text Secondary</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">bg-text_secondary</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">#4F4F4F</p>
          </div>

          {/* Color de text_strong */}
          <div className="p-4 rounded-lg border dark:border-dark-border">
            <div className="h-20 rounded mb-2 bg-text_strong"></div>
            <p className="font-medium text-foreground dark:text-dark-foreground">Text Strong</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">bg-text_strong</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">#121212</p>
          </div>

          {/* Color de accent */}
          <div className="p-4 rounded-lg border dark:border-dark-border">
            <div className="h-20 rounded mb-2 bg-accent"></div>
            <p className="font-medium text-foreground dark:text-dark-foreground">Accent</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">bg-accent</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">#2D9CDB</p>
          </div>

          {/* Color de success */}
          <div className="p-4 rounded-lg border dark:border-dark-border">
            <div className="h-20 rounded mb-2 bg-success"></div>
            <p className="font-medium text-foreground dark:text-dark-foreground">Success</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">bg-success</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">#27AE60</p>
          </div>

          {/* Color de warning */}
          <div className="p-4 rounded-lg border dark:border-dark-border">
            <div className="h-20 rounded mb-2 bg-warning"></div>
            <p className="font-medium text-foreground dark:text-dark-foreground">Warning</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">bg-warning</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">#F2C94C</p>
          </div>

          {/* Color de destructive */}
          <div className="p-4 rounded-lg border dark:border-dark-border">
            <div className="h-20 rounded mb-2 bg-destructive"></div>
            <p className="font-medium text-foreground dark:text-dark-foreground">Destructive</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">bg-destructive</p>
            <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">#C4181E</p>
          </div>
        </div>
        
        <h2 className="text-xl font-semibold mb-4 text-foreground dark:text-dark-foreground">Tema Oscuro</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-gray-900 p-4 rounded-lg">
          {/* Color Primario Oscuro */}
          <div className="p-4 rounded-lg border border-gray-700">
            <div className="h-20 rounded mb-2 bg-dark-primary"></div>
            <p className="font-medium text-white">Primario Oscuro</p>
            <p className="text-sm text-gray-400">bg-dark-primary</p>
            <p className="text-sm text-gray-400">#F1494F</p>
          </div>
          
          {/* Color Secundario Oscuro */}
          <div className="p-4 rounded-lg border border-gray-700">
            <div className="h-20 rounded mb-2 bg-dark-secondary"></div>
            <p className="font-medium text-white">Secundario Oscuro</p>
            <p className="text-sm text-gray-400">bg-dark-secondary</p>
            <p className="text-sm text-gray-400">#1F1F1F</p>
          </div>
          
          {/* Color de Fondo Oscuro */}
          <div className="p-4 rounded-lg border border-gray-700">
            <div className="h-20 rounded mb-2 bg-dark-background border border-gray-600"></div>
            <p className="font-medium text-white">Fondo Oscuro</p>
            <p className="text-sm text-gray-400">bg-dark-background</p>
            <p className="text-sm text-gray-400">#0A0A0A</p>
          </div>

          {/* {colo de neutral Oscuro} */}
          <div className="p-4 rounded-lg border border-gray-700">
            <div className="h-20 rounded mb-2 bg-dark-neutral"></div>
            <p className="font-medium text-white">Neutral Oscuro</p>
            <p className="text-sm text-gray-400">bg-dark-neutral</p>
            <p className="text-sm text-gray-400">#1A1A1A</p>
          </div>

          {/* Color de muted oscuro */}
          <div className="p-4 rounded-lg border border-gray-700">
            <div className="h-20 rounded mb-2 bg-dark-muted"></div>
            <p className="font-medium text-white">Muted Oscuro</p>
            <p className="text-sm text-gray-400">bg-dark-muted</p>
            <p className="text-sm text-gray-400">#2D3748</p>
          </div>

          {/* Color de text_primary oscuro */}
          <div className="p-4 rounded-lg border border-gray-700">
            <div className="h-20 rounded mb-2 bg-dark-text_primary"></div>
            <p className="font-medium text-white">Text Primary Oscuro</p>
            <p className="text-sm text-gray-400">bg-dark-text_primary</p>
            <p className="text-sm text-gray-400">#E2E8F0</p>
          </div>

          {/* Color de text_secondary oscuro */}
          <div className="p-4 rounded-lg border border-gray-700">
            <div className="h-20 rounded mb-2 bg-dark-text_secondary"></div>
            <p className="font-medium text-white">Text Secondary Oscuro</p>
            <p className="text-sm text-gray-400">bg-dark-text_secondary</p>
            <p className="text-sm text-gray-400">#4F4F4F</p>
          </div>

          {/* Color de text_strong oscuro */}
          <div className="p-4 rounded-lg border border-gray-700">
            <div className="h-20 rounded mb-2 bg-dark-text_strong"></div>
            <p className="font-medium text-white">Text Strong Oscuro</p>
            <p className="text-sm text-gray-400">bg-dark-text_strong</p>
            <p className="text-sm text-gray-400">#121212</p>
          </div>

          {/* Color de accent oscuro */}
          <div className="p-4 rounded-lg border border-gray-700">
            <div className="h-20 rounded mb-2 bg-dark-accent"></div>
            <p className="font-medium text-white">Accent Oscuro</p>
            <p className="text-sm text-gray-400">bg-dark-accent</p>
            <p className="text-sm text-gray-400">#2D9CDB</p>
          </div>

          {/* Color de success oscuro */}
          <div className="p-4 rounded-lg border border-gray-700">
            <div className="h-20 rounded mb-2 bg-dark-success"></div>
            <p className="font-medium text-white">Success Oscuro</p>
            <p className="text-sm text-gray-400">bg-dark-success</p>
            <p className="text-sm text-gray-400">#27AE60</p>
          </div>

          {/* Color de warning oscuro */}
          <div className="p-4 rounded-lg border border-gray-700">
            <div className="h-20 rounded mb-2 bg-dark-warning"></div>
            <p className="font-medium text-white">Warning Oscuro</p>
            <p className="text-sm text-gray-400">bg-dark-warning</p>
            <p className="text-sm text-gray-400">#F2C94C</p>
          </div>

          {/* Color de destructive oscuro */}
          <div className="p-4 rounded-lg border border-gray-700">
            <div className="h-20 rounded mb-2 bg-dark-destructive"></div>
            <p className="font-medium text-white">Destructive Oscuro</p>
            <p className="text-sm text-gray-400">bg-dark-destructive</p>
            <p className="text-sm text-gray-400">#C4181E</p>
          </div>
        </div>
      </article>
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Panel de Reportes</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Datos de estadísticas de usuarios
        </p>
      </header>

      <div className="flex justify-center">
        <div className="flex gap-4 flex-wrap bg-white dark:bg-gray-800 rounded-lg shadow p-4 mb-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {!loading && estadisticas.reduce((sum, item) => sum + (item.items_subidos || 0), 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
            Ítems subidos
            </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {!loading && totalUsuarios.toLocaleString()}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
            usuarios totales:
            </div>
        </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {!loading && estadisticas.reduce((sum, item) => sum + (item.compartir_perfil || 0), 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
            Veces compartido el perfil
            </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {!loading && estadisticas.reduce((sum, item) => sum + (item.compartir_items || 0), 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
            Ítems compartidos
            </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {!loading && estadisticas.reduce((sum, item) => sum + (item.busqueda || 0), 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
            Búsquedas realizadas
            </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {!loading && estadisticas.reduce((sum, item) => sum + (item.inicios_sesion || 0), 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
            Inicios de sesión
            </div>
        </div>

        {/* Tarjeta de Clics en Botón Premium */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {!loading && estadisticas.reduce((sum, item) => sum + (item.clics_boton_premium || 0), 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
            Clics en botón Premium
            </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {loadingFollows ? (
              <div className="animate-pulse h-8 w-16 bg-gray-300 dark:bg-gray-600 rounded"></div>
            ) : (
              totalRelacionesSeguimiento.toLocaleString()
            )}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
            Relaciones de Seguimiento
            </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {loading ? (
              <div className="animate-pulse h-8 w-16 bg-gray-300 dark:bg-gray-600 rounded"></div>
            ) : (
              estadisticas.reduce((sum, item) => sum + (item.marketplace || 0), 0).toLocaleString()
            )}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
            Favoritos
            </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {loading ? (
              <div className="animate-pulse h-8 w-16 bg-gray-300 dark:bg-gray-600 rounded"></div>
            ) : (
              estadisticas.reduce((sum, item) => sum + (item.carrito || 0), 0).toLocaleString()
            )}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
            Carrito
            </div>
        </div>
        </div>
      </div>

      {/* Sección de Estadísticas de Ventas */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Estadísticas de Ventas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {/* Tarjeta de total de artículos en venta */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 md:col-span-2 lg:col-span-3 xl:col-span-2">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {loadingTotal ? (
                <div className="animate-pulse h-8 w-16 bg-gray-300 dark:bg-gray-600 rounded"></div>
              ) : (
                totalEnVenta
              )}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Total de artículos en venta
            </div>
          </div>
          
          {/* Tarjeta de vinilos en venta */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {loadingVinilos ? (
                <div className="animate-pulse h-8 w-16 bg-gray-300 dark:bg-gray-600 rounded"></div>
              ) : (
                vinilosEnVenta
              )}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Vinilos en venta
            </div>
          </div>
          
          {/* Tarjeta de cartas en venta */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {loadingCartas ? (
                <div className="animate-pulse h-8 w-16 bg-gray-300 dark:bg-gray-600 rounded"></div>
              ) : (
                cartasEnVenta
              )}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Cartas en venta
            </div>
          </div>
          
          {/* Tarjeta de libros en venta */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {loadingLibros ? (
                <div className="animate-pulse h-8 w-16 bg-gray-300 dark:bg-gray-600 rounded"></div>
              ) : (
                librosEnVenta
              )}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Libros en venta
            </div>
          </div>
          
          {/* Tarjeta de mangas en venta */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {loadingMangas ? (
                <div className="animate-pulse h-8 w-16 bg-gray-300 dark:bg-gray-600 rounded"></div>
              ) : (
                mangasEnVenta
              )}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Mangas en venta
            </div>
          </div>
          
          {/* Tarjeta de otros artículos en venta */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {loadingOtros ? (
                <div className="animate-pulse h-8 w-16 bg-gray-300 dark:bg-gray-600 rounded"></div>
              ) : (
                otrosEnVenta
              )}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Otros artículos en venta
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center">
        {loading ? (
          <div className="text-gray-500 dark:text-gray-400">
            <p>Cargando datos de estadísticas...</p>
          </div>
        ) : error ? (
          <div className="text-red-500">
            <p>Error: {error}</p>
            <button 
              onClick={fetchEstadisticas}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <div className="text-left">
            <p className="mb-4 text-gray-700 dark:text-gray-300">
              Se han cargado {estadisticas.length} registros de estadísticas de usuarios.
            </p>
            <details className="mb-4">
              <summary className="cursor-pointer text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium">
                Ver detalles de estadísticas
              </summary>
              <div className="mt-2 bg-white dark:bg-gray-700 p-4 rounded-lg shadow overflow-x-auto">
                <pre className="text-xs text-gray-800 dark:text-gray-200">
                  {JSON.stringify(estadisticas, null, 2)}
                </pre>
              </div>
            </details>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Los datos también están disponibles en la consola del navegador (F12 → Console)
            </p>
          </div>
        )}
      </div>

      <div className="max-w-4xl mx-auto bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center">
        {feedbackLoading ? (
          <div className="text-gray-500 dark:text-gray-400">
            <p>Cargando comentarios...</p>
          </div>
        ) : feedbackError ? (
          <div className="text-red-500">
            <p>Error: {feedbackError}</p>
            <button 
              onClick={fetchFeedback}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <div className="text-left">
            <p className="mb-4 text-gray-700 dark:text-gray-300">
              Se han cargado {feedbackData.length} comentarios de usuarios.
              {feedbackData.length > 0 && (
                <span className="block mt-2 text-lg font-medium">
                  Calificación promedio: {feedbackPromedio} / 5
                </span>
              )}
            </p>
            
            <details className="mb-6 bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
              <summary className="cursor-pointer p-4 flex justify-between items-center focus:outline-none">
                <span className="font-medium text-gray-900 dark:text-white">
                  Ver comentarios ({feedbackData.filter(item => item.feedback?.trim()).length})
                </span>
                <svg className="w-5 h-5 text-gray-500 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-4 max-h-96 overflow-y-auto">
                {feedbackData
                  .filter(item => item.feedback && item.feedback.trim() !== '')
                  .map((item) => (
                    <div key={item.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            Usuario: {item.user_id.substring(0, 8)}...
                          </p>
                          <div className="flex items-center mt-1">
                            <span className="text-yellow-400">
                              {'★'.repeat(Math.round(item.experiencia))}
                              {'☆'.repeat(5 - Math.round(item.experiencia))}
                            </span>
                            <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
                              ({item.experiencia}/5)
                            </span>
                          </div>
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(item.creado_en).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-2 text-gray-700 dark:text-gray-300">
                        {item.feedback}
                      </p>
                    </div>
                  ))}
                
                {feedbackData.filter(item => item.feedback && item.feedback.trim() !== '').length === 0 && (
                  <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                    No hay comentarios disponibles
                  </div>
                )}
              </div>
            </details>
            <details className="mb-4">
              <summary className="cursor-pointer text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium">
                Ver datos en bruto
              </summary>
              <div className="mt-2 bg-white dark:bg-gray-700 p-4 rounded-lg shadow overflow-x-auto">
                <pre className="text-xs text-gray-800 dark:text-gray-200">
                  {JSON.stringify(feedbackData, null, 2)}
                </pre>
              </div>
            </details>
          </div>
        )}
      </div>

      {/* Sección de Feedback Premium */}
      <div className="max-w-4xl mx-auto bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center mb-8">
        {premiumFeedbackLoading ? (
          <div className="text-gray-500 dark:text-gray-400">
            <p>Cargando comentarios premium...</p>
          </div>
        ) : premiumFeedbackError ? (
          <div className="text-red-500">
            <p>Error: {premiumFeedbackError}</p>
            <button 
              onClick={fetchPremiumFeedback}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <div className="text-left">
            <p className="mb-4 text-gray-700 dark:text-gray-300">
              Se han cargado {premiumFeedbackData.length} respuestas sobre funcionalidades premium.
            </p>
            
            <details className="mb-6 bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
              <summary className="cursor-pointer p-4 flex justify-between items-center focus:outline-none">
                <span className="font-medium text-gray-900 dark:text-white">
                  Ver respuestas premium ({premiumFeedbackData.length})
                </span>
                <svg className="w-5 h-5 text-gray-500 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-4 max-h-96 overflow-y-auto">
                {premiumFeedbackData.length > 0 ? (
                  premiumFeedbackData.map((item) => (
                    <div key={item.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            Usuario: {item.user_id.substring(0, 8)}...
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {new Date(item.fecha_envio).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="mt-3 space-y-2">
                        <div>
                          <span className="font-medium">F. de interés: </span>
                          <span className="text-gray-700 dark:text-gray-300">{item.funcion_interes_principal}</span>
                        </div>
                        <div>
                          <span className="font-medium">Razón: </span>
                          <span className="text-gray-700 dark:text-gray-300">{item.razon_interes_o_no}</span>
                        </div>
                        {item.disposicion_a_pagar && (
                          <div>
                            <span className="font-medium">Disposición a pagar: </span>
                            <span className="text-gray-700 dark:text-gray-300">{item.disposicion_a_pagar}</span>
                          </div>
                        )}
                        {item.email_contacto && (
                          <div className="text-sm">
                            <span className="font-medium">Contacto: </span>
                            <a 
                              href={`mailto:${item.email_contacto}`}
                              className="text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              {item.email_contacto}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                    No hay respuestas premium disponibles
                  </div>
                )}
              </div>
            </details>

            {/* Tabla de estadísticas de características */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                Estadísticas de características solicitadas
              </h3>
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Característica
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Cantidad
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Porcentaje
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {allFeatures.map((feature) => (
                        <tr key={feature} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                            {feature}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                            {featureCounts[feature] || 0}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                            {totalSelections > 0 
                              ? `${((featureCounts[feature] || 0) / totalSelections * 100).toFixed(1)}%` 
                              : '0%'}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-gray-50 dark:bg-gray-800 font-semibold">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          Total
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          {totalSelections}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          100%
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <details className="mb-4">
              <summary className="cursor-pointer text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium">
                Ver datos en bruto
              </summary>
              <div className="mt-2 bg-white dark:bg-gray-700 p-4 rounded-lg shadow overflow-x-auto">
                <pre className="text-xs text-gray-800 dark:text-gray-200">
                  {JSON.stringify(premiumFeedbackData, null, 2)}
                </pre>
              </div>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
