export interface Measurements {
  height: string;
  chest: string;
  waist: string;
  hips: string;
  shoulders: string;
  armLength: string;
  inseam: string;
}

export interface Outfit {
  id: number;
  name: string;
  type: string;
  color: string;
  price: string;
}

export type Step = 'capture' | 'avatar' | 'measurements' | 'wardrobe';