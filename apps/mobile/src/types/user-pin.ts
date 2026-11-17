export type UserPin = {
  id: number;
  name: string;
  description: string;
  photoUri: string | null;
  longitude: number;
  latitude: number;
  createdAt: number;
};

export type NewUserPin = {
  name: string;
  description: string;
  photoUri: string | null;
  longitude: number;
  latitude: number;
};
