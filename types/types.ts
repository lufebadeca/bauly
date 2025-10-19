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

export type ItemType = Vinyl | CardItem | Book | Manga | Other | Cassette | VHS | DVD | Comic | ScaleModel | VideoGame | Toy | ActionFigure;

export type BaseItem = {
  id: string;
  user_id: string;
  titulo: string;
  descripcion: string;
  precio_estimado: number;
  imagen_url: string | null;
  fecha_agregacion: string;
  tipo: ItemType;
};

export type Vinyl = BaseItem & {
  tipo: "vinyls";
  autor?: string;
  año_de_lanzamiento: number;
  estado_del_disco: string;
  genero: string;
};

export type CardItem = BaseItem & {
  tipo: "cards";
  franquicia: string;
  rareza: string;
  cantidad: number;
  subtipo: string;
  autor?: string;
};

export type Book = BaseItem & {
  tipo: "books";
  autor?: string;
  editorial: string;
  genero: string;
  estado: string;
  formato: string;
};

export type Manga = BaseItem & {
  tipo: "mangas";
  autor?: string;
  editorial: string;
  genero: string;
  estado: string;
  formato: string;
  pais_de_origen: string;
  franquicia: string;
};

export type Other = BaseItem & {
  tipo: "otros";
  tipo_de_articulo: string;
  material: string;
  marca: string;
  modelo: string;
  año_de_fabricacion: number;
  estado: string;
  franquicia: string;
};

export type Cassette = BaseItem & {
  tipo: "cassettes";
  autor?: string;
  año_de_lanzamiento: number;
  estado_del_disco: string;
  genero: string;
  material: string;
};

export type VHS = BaseItem & {
  tipo: "vhs";
  autor?: string;
  año_de_lanzamiento: number;
  estado_del_disco: string;
  genero: string;
  material: string;
};

export type DVD = BaseItem & {
  tipo: "dvd";
  autor?: string;
  año_de_lanzamiento: number;
  estado_del_disco: string;
  genero: string;
  material: string;
};

export type Comic = BaseItem & {
  tipo: "comics";
  autor?: string;
  año_de_lanzamiento: number;
  estado_del_disco: string;
  genero: string;
  material: string;
};

export type ScaleModel = BaseItem & {
  tipo: "scale_models";
  autor?: string;
  año_de_lanzamiento: number;
  estado_del_disco: string;
  genero: string;
  material: string;
};

export type VideoGame = BaseItem & {
  tipo: "video_games";
  autor?: string;
  año_de_lanzamiento: number;
  estado_del_disco: string;
  genero: string;
  material: string;
};

export type Toy = BaseItem & {
  tipo: "toys";
  autor?: string;
  año_de_lanzamiento: number;
  estado_del_disco: string;
  genero: string;
  material: string;
};

export type ActionFigure = BaseItem & {
  tipo: "action_figures";
  autor?: string;
  año_de_lanzamiento: number;
  estado_del_disco: string;
  genero: string;
  material: string;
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

export type Item = Vinyl | CardItem | Book | Manga | Other | Cassette | VHS | DVD | Comic | ScaleModel | VideoGame | Toy | ActionFigure;
