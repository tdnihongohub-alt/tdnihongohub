import { createContext,useContext } from 'react';
import type { Festivity } from './festivity';
export const FestivityContext=createContext<Festivity>('none');
export const useFestivity=()=>useContext(FestivityContext);
export const HeroDesignContext=createContext<Festivity>('none');
export const useHeroDesign=()=>useContext(HeroDesignContext);
