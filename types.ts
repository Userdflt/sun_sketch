import type { ReactElement } from "react";

export interface Location {
  lat: number;
  lng: number;
}

export interface Point {
    x: number;
    y: number;
}

export interface SunPosition {
  azimuth: number; // degrees from North, clockwise
  altitude: number; // degrees from horizon
}

export interface ShadowData {
  length: number; // meters
  direction: number; // degrees from North, clockwise
}

export type ObjectType = 'Building' | 'Tree';

interface BaseObject {
    id: string;
    type: ObjectType;
    height: number;
}

export interface BuildingObject extends BaseObject {
    type: 'Building';
    points: Point[];
}

export interface TreeObject extends BaseObject {
    type: 'Tree';
    center: Point;
    radius: number;
}

export type DrawnObject = BuildingObject | TreeObject;


export interface FormState {
    lat: string;
    lng: string;
    date: string;
    time: string;
    objectHeight: string; // Height of the object to be drawn next
    planScale: string; // pixels per meter
    northOffset: string; // degrees
}

// Props for a generic input field component
export interface InputFieldProps {
    label:string;
    id: string;
    type: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    step?: string;
    required?: boolean;
}

// Props for the main results display card
export interface ResultCardProps {
    title: string;
    value: string;
    unit: string;
    icon: ReactElement;
}