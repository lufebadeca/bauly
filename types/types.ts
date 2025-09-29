export interface UserProfile {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  photo_profile?: string;
  photo_banner?: string;
  bio?: string;
  genero?: string;
  fecha_nacimiento?: string | null;
  pais?: string;
  ciudad?: string;
  rol?: string;
  fecha_creacion?: string;
  fecha_actualizacion?: string;
  followers?: number;
  following?: number;
  collections?: number;
  isFollowing?: boolean;
}

export type AuthProfile = {
  id: string;
  email?: string;
  aud?: string;
  role?: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
    [key: string]: any;
  };
};

export interface Category {
  selectIndex: number;
  title: { en: string; es: string };
  name: string;
  description: string;
  image: string;
  gradient: string;
  clase: { en: string; es: string };
  campos: { en: string[]; es: string[] };
  database_fields: string[];
}

export type ItemType = Vinyl | CardItem | Book | Manga | Other;

export type BaseItem = {
  id: string;
  user_id: string;
  titulo: string;
  precio_estimado: number;
  imagen_url: string | null;
  tipo: ItemType;
};

export type Vinyl = BaseItem & {
  tipo: "vinyl";
  autor?: string;
  año_de_lanzamiento: number;
  estado_del_disco: string;
  genero: string;
};

export type CardItem = BaseItem & {
  tipo: "card";
  franquicia: string;
  rareza: string;
  cantidad: number;
  subtipo: string;
  autor?: string;
};

export type Book = BaseItem & {
  tipo: "book";
  autor?: string;
  editorial: string;
  genero: string;
  estado: string;
  formato: string;
  fecha_agregacion: string;
};

export type Manga = BaseItem & {
  tipo: "manga";
  autor?: string;
  editorial: string;
  genero: string;
  estado: string;
  formato: string;
  pais_de_origen: string;
  franquicia: string;
  fecha_agregacion: string;
};

export type Other = BaseItem & {
  tipo: "otro";
  descripcion: string;
  tipo_de_articulo: string;
  material: string;
  marca: string;
  modelo: string;
  año_de_fabricacion: number;
  estado: string;
  franquicia: string;
  fecha_agregacion: string;
};

export type StoreProfileProps = {
  storeData: {
    id: string;
    nombre: string;
    apellido?: string;
    photo_profile?: string;
    photo_banner?: string;
    bio?: string;
    // Agrega aquí cualquier otro campo específico para tiendas
  };
};

export type Item = Vinyl | CardItem | Book | Manga | Other;
