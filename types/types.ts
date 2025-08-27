export interface UserProfile {
  id: string;
  nombre: string;
  apellido: string;
  genero?: string;
  fecha_nacimiento?: string;
  email?: string;
  avatar_url?: string;
  bio?: string;
  followers?: number;
  following?: number;
  collections?: number;
  pais?: string;
  ciudad?: string;
  isFollowing?: boolean;
  rol?: string;
}

export type AuthProfile = {
  id: string;
  email?: string;
  aud?: string;
  role?: string;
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

export type Item = Vinyl | CardItem | Book | Manga | Other;
