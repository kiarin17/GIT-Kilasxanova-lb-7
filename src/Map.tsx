// @ts-nocheck
import React, { useState, useEffect, useContext, useCallback, createContext } from 'react';
import { load } from '@2gis/mapgl';
import dtpData from './data/kostroma-dtp.json';

const MapContext = createContext([undefined, () => {}]);

export const MapProvider = ({ children }) => {
    const [mapInstance, setMapInstance] = useState();

    return (
        <MapContext.Provider value={[mapInstance, setMapInstance]}>
            {children}
        </MapContext.Provider>
    );
};

const MapWrapper = React.memo(
    () => {
        return <div id="map-container" style={{ width: '100%', height: '100%' }}></div>;
    },
    () => true
);

const MapGL = () => {
    const [, setMapInstance] = useContext(MapContext);

    useEffect(() => {
        let map = null;

        const initMap = async () => {
            try {
                const mapglAPI = await load();
                map = new mapglAPI.Map('map-container', {
                    center: [40.926776, 57.767903],
                    zoom: 13,
                    key: 'efb4c0d7-46d3-4b73-9bb2-70d9b27250e2',
                    style: '885def78-b7bb-4ec0-8cb2-01d80324bfeb'
                });

                
                const source = new mapglAPI.GeoJsonSource(map, {
                    data: dtpData,
                    attributes: { visible: true }
                });

                const dtpLayer = {
                    id: 'dtp-points-layer',
                    filter: ['match', ['sourceAttr', 'visible'], [true], true, false],
                    type: 'point',
                    style: {
                        iconImage: 'marker',
                        iconWidth: 15,
                        iconColor: '#ff4444',
                        textField: ['concat', ['get', 'severity'], ' | ', ['get', 'category']],
                        textFont: ['Noto_Sans'],
                        textColor: '#000000',
                        textOffset: [0, -1.5]
                    }
                };

                
                map.on('styleload', () => {
                    map.addLayer(dtpLayer);
                    console.log('Слой с ДТП добавлен');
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

const MoveMapButton = () => {
    const [mapInstance] = useContext(MapContext);

    const setInitialCenter = useCallback(() => {
        if (mapInstance) {
            mapInstance.setCenter([40.926894, 57.767918]);
            console.log('Центр карты установлен на Кострому');
        }
    }, [mapInstance]);

    return (
        <button style={{ padding: '4px 10px', cursor: 'pointer' }} onClick={setInitialCenter}>
            Установить начальный центр
        </button>
    );
};

console.log('Пример данных:', dtpData.features[0]?.properties);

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