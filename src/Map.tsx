// @ts-nocheck
import React, { useState, useEffect, useContext, useCallback, createContext } from 'react';
import { load } from '@2gis/mapgl';
import dtpData from './data/kostroma-dtp.json';
import './styles/MapUI.css';

const limitedDtpData = {
    ...dtpData,
    features: dtpData.features.slice(0, 500)
};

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
    const [stats, setStats] = useState({ total: 0, injured: 0, fatal: 0 });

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

                // Подсчёт статистики
                if (dtpData && dtpData.features) {
                    const total = dtpData.features.length;
                    let injured = 0;
                    let fatal = 0;
                    
                    dtpData.features.forEach(feature => {
                        if (feature.properties?.injured_count) {
                            injured += feature.properties.injured_count;
                        }
                        if (feature.properties?.severity?.toLowerCase() === 'смертельный') {
                            fatal++;
                        }
                    });
                    
                    setStats({ total, injured, fatal });
                }

                const source = new mapglAPI.GeoJsonSource(map, {
                    data: dtpData,
                    attributes: { visible: true }
                });

                // const dtpLayer = {
                //     id: 'dtp-points-layer',
                //     filter: ['match', ['sourceAttr', 'visible'], [true], true, false],
                //     type: 'point',
                //     style: {
                //         iconImage: 'авария',
                //         iconWidth: 40,
                //         iconColor: '#ff4444',
                //         textField: ['concat', ['get', 'severity'], ' | ', ['get', 'category']],
                //         textFont: ['Noto_Sans'],
                //         textColor: '#000000',
                //         textOffset: [0, -1.5]
                //     }
                // };

                const heatmapLayer = {
    id: 'dtp-heatmap-layer',
    filter: ['match', ['sourceAttr', 'visible'], [true], true, false],
    type: 'heatmap',
    style: {
        color: [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0, 'rgba(0, 0, 0, 0)',           
            0.1, 'rgba(0, 100, 255, 0.5)',   
            0.3, 'rgba(0, 200, 255, 0.7)', 
            0.5, 'rgba(100, 255, 100, 0.8)', 
            0.7, 'rgba(255, 200, 0, 0.9)',   
            0.9, 'rgba(255, 100, 0, 1)',     
            1, 'rgba(255, 0, 0, 1)'          
        ],
        radius: 25,     
        intensity: 0.7,  
        opacity: 0.8     
    }
};

                // map.on('styleload', () => {
                //     map.addLayer(dtpLayer);
                //     console.log('Слой с ДТП добавлен');
                // });

                map.on('styleload', () => {
    map.addLayer(heatmapLayer); 
    console.log('Тепловая карта ДТП добавлена');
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
        <button className="map-primary-btn" onClick={setInitialCenter}>
            Вернуться в центр Костромы
        </button>
    );
};

// Компонент управления картой
const MapControls = () => {
    const [mapInstance] = useContext(MapContext);
    
    const zoomIn = () => {
        if (mapInstance) {
            const zoom = mapInstance.getZoom();
            mapInstance.setZoom(zoom + 1);
        }
    };
    
    const zoomOut = () => {
        if (mapInstance) {
            const zoom = mapInstance.getZoom();
            mapInstance.setZoom(zoom - 1);
        }
    };
    
    
};

console.log('Пример данных:', dtpData.features[0]?.properties);

export const Map = () => {
    const [stats, setStats] = useState({ total: 0, injured: 0, fatal: 0 });
    
   
    
    return (
        <MapProvider>
            <div className="map-container" style={{ width: '100%', height: '100%', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 1000 }}>
                    <MoveMapButton />
                </div>
                <MapControls />
                
                
                
                <div className="map-legend">
                    <div className="map-legend-title">Легенда</div>
                    <div className="map-legend-item">
                        <div className="map-legend-color" style={{ background: '#ff4444' }}></div>
                        <span className="map-legend-text">Место ДТП</span>
                    </div>
                </div>
                
                <div style={{ width: '100%', height: '100%' }}>
                    <MapGL />
                </div>
            </div>
        </MapProvider>
    );
};