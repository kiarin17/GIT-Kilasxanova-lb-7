// src/global.d.ts

interface GeoJsonSourceOptions {
    data: any;
    attributes?: Record<string, any>;
}

declare namespace mapgl {
    interface Map {
        destroy(): void;
        setCenter(center: [number, number]): void;
        setZoom(zoom: number): void;
        getCenter(): [number, number];
        getZoom(): number;
        on(event: string, callback: () => void): void;
        off(event: string, callback: () => void): void;
        addLayer(layer: any, before?: string): void;
        removeLayer(id: string): void;
    }
    
    interface MapOptions {
        center: [number, number];
        zoom: number;
        key: string;
        style?: string;
    }
    
    class GeoJsonSource {
        constructor(map: mapgl.Map, options: GeoJsonSourceOptions);
        update(data: any): void;
        destroy(): void;
    }
}