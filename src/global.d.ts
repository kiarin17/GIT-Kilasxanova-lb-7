// src/global.d.ts
declare namespace mapgl {
    interface Map {
        destroy(): void;
        setCenter(center: [number, number]): void;
        setZoom(zoom: number): void;
    }
    
    interface MapOptions {
        center: [number, number];
        zoom: number;
        key: string;
        style?: string;
    }
}