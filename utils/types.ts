export type Note = {
    id: string;
    title: string;
    url: string;
    version: number;
    summary?: string;
  };
  
  export type Category = {
    id: string;
    title: string;
    description?: string;
    thumbnail?: string;
    children: Note[];
  };