// src/Map.tsx
import React, { useState, useEffect, useContext, useCallback, createContext } from 'react';
import { load } from '@2gis/mapgl';

// Создаем контекст
const MapContext = createContext<[mapgl.Map | undefined, React.Dispatch<React.SetStateAction<mapgl.Map | undefined>>]>([
    undefined,
    () => {},
]);

// Провайдер контекста
export const MapProvider = ({ children }: { children: React.ReactNode }) => {
    const [mapInstance, setMapInstance] = useState<mapgl.Map | undefined>();

    return (
        <MapContext.Provider value={[mapInstance, setMapInstance]}>
            {children}
        </MapContext.Provider>
    );
};

// Обертка для контейнера карты
const MapWrapper = React.memo(
    () => {
        return <div id="map-container" style={{ width: '100%', height: '100%' }}></div>;
    },
    () => true
);

// Компонент карты
const MapGL = () => {
    const [, setMapInstance] = useContext(MapContext);

    useEffect(() => {
        let map: mapgl.Map | undefined;

        const initMap = async () => {
            try {
                const mapglAPI = await load();
                map = new mapglAPI.Map('map-container', {
                    center: [40.926776, 57.767903], 
                    zoom: 13,
                    key: 'efb4c0d7-46d3-4b73-9bb2-70d9b27250e2',
                    style: '885def78-b7bb-4ec0-8cb2-01d80324bfeb'
                });
                setMapInstance(map);
                console.log('Карта успешно создана');
            } catch (error) {
                console.error('Ошибка загрузки карты:', error);
            }
        };

        initMap();

        return () => {
            if (map) {
                map.destroy();
                setMapInstance(undefined);
            }
        };
    }, [setMapInstance]);

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <MapWrapper />
        </div>
    );
};

// Кнопка перемещения карты
const MoveMapButton = () => {
    const [mapInstance] = useContext(MapContext);

    const setInitialCenter = useCallback(() => {
        if (mapInstance) {
            mapInstance.setCenter([40.926894, 57.767918]); // Кострома
            console.log('Центр карты установлен на Кострому');
        }
    }, [mapInstance]);

    return (
        <button 
            style={{ padding: '4px 10px', cursor: 'pointer' }}
            onClick={setInitialCenter}
        >
            Установить начальный центр
        </button>
    );
};

// Основной компонент, который экспортируем
export const Map = () => {
    return (
        <MapProvider>
            <div style={{ padding: '10px' }}>
                <div style={{ padding: '0 0 6px' }}>
                    Перетащите карту, а затем нажмите кнопку: <MoveMapButton />
                </div>
                <div style={{ width: '100%', height: '500px', border: '1px solid #ccc' }}>
                    <MapGL />
                </div>
            </div>
        </MapProvider>
    );
};