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

    useEffect(() => {
        let map = null;

        const initMap = async () => {
            try {
                const mapglAPI = await load();
                map = new mapglAPI.Map('map-container', {
                    center: [40.926776, 57.767903],
                    zoom: 18.5,
                    key: 'efb4c0d7-46d3-4b73-9bb2-70d9b27250e2',
                    style: '885def78-b7bb-4ec0-8cb2-01d80324bfeb',
                    pitch: 85,
                    rotation: -47,
                    maxPitch: 89,
                    lowZoomMaxPitch: 45,
                    styleState: { globeEnabled: true }
                });

                const source = new mapglAPI.GeoJsonSource(map, {
                    data: limitedDtpData,
                    attributes: { visible: true }
                });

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

                map.patchStyleState({ 
                    graphicsPreset: 'immersive',
                    globeEnabled: true,
                });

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


const MapUI = () => {
    const [mapInstance] = useContext(MapContext);
    const [currentPreset, setCurrentPreset] = useState('immersive');
    const [trafficEnabled, setTrafficEnabled] = useState(false);
    const [globeEnabled, setGlobeEnabled] = useState(true);
    const [immersiveRoadsEnabled, setImmersiveRoadsEnabled] = useState(false);

    const setPreset = (preset) => {
        if (mapInstance) {
            mapInstance.patchStyleState({ graphicsPreset: preset });
            setCurrentPreset(preset);
            console.log('Графический режим:', preset);
        }
    };

    const toggleTraffic = () => {
        if (mapInstance) {
            const newState = !trafficEnabled;
            mapInstance.setTrafficEnabled(newState);
            setTrafficEnabled(newState);
            console.log('Пробки:', newState ? 'включены' : 'выключены');
        }
    };

    const toggleGlobe = () => {
        if (mapInstance) {
            const currentState = mapInstance.getStyleState();
            const newState = !currentState.globeEnabled;
            mapInstance.patchStyleState({ globeEnabled: newState });
            setGlobeEnabled(newState);
            console.log('Глобус:', newState ? 'включен' : 'выключен');
        }
    };

    const toggleImmersiveRoads = () => {
        if (mapInstance) {
            const newState = !immersiveRoadsEnabled;
            mapInstance.patchStyleState({ immersiveRoadsOn: newState });
            setImmersiveRoadsEnabled(newState);
            console.log('Иммерсивные дороги:', newState ? 'включены' : 'выключены');
        }
    };

    const setInitialCenter = () => {
        if (mapInstance) {
            mapInstance.setCenter([40.926894, 57.767918]);
            console.log('Центр карты установлен на Кострому');
        }
    };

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

    return (
        <>
            {/* Левая панель */}
            <div className="map-left-panel">
                <button className="map-primary-btn" onClick={setInitialCenter}>
                    Вернуться в центр Костромы
                </button>
                
                <div className="map-button-group">
                    <div className="map-button-group-title">Графический режим</div>
                    <div className="map-button-row">
                        <button 
                            className={`map-preset-btn ${currentPreset === 'light' ? 'active' : ''}`}
                            onClick={() => setPreset('light')}
                        >
                            Light
                        </button>
                        <button 
                            className={`map-preset-btn ${currentPreset === 'normal' ? 'active' : ''}`}
                            onClick={() => setPreset('normal')}
                        >
                            Normal
                        </button>
                        <button 
                            className={`map-preset-btn ${currentPreset === 'immersive' ? 'active' : ''}`}
                            onClick={() => setPreset('immersive')}
                        >
                            Immersive
                        </button>
                    </div>
                </div>
                
                <div className="map-button-group">
                    <div className="map-button-group-title">Эффекты</div>
                    <button 
                        className={`map-toggle-btn ${trafficEnabled ? 'active' : ''}`}
                        onClick={toggleTraffic}
                    >
                        Пробки {trafficEnabled ? 'ON' : 'OFF'}
                    </button>
                    <button 
                        className={`map-toggle-btn ${globeEnabled ? 'active' : ''}`}
                        onClick={toggleGlobe}
                        style={{ marginTop: '8px' }}
                    >
                        Глобус {globeEnabled ? 'ON' : 'OFF'}
                    </button>
                    <button 
                        className={`map-toggle-btn ${immersiveRoadsEnabled ? 'active' : ''}`}
                        onClick={toggleImmersiveRoads}
                        style={{ marginTop: '8px' }}
                    >
                        3D Дороги {immersiveRoadsEnabled ? 'ON' : 'OFF'}
                    </button>
                </div>
            </div>
            
            
            
            {/* Легенда */}
            <div className="map-legend">
                <div className="map-legend-title">Легенда тепловой карты</div>
                <div className="map-legend-item">
                    <div className="map-legend-color heatmap-low"></div>
                    <span className="map-legend-text">Низкая плотность ДТП</span>
                </div>
                <div className="map-legend-item">
                    <div className="map-legend-color heatmap-mid"></div>
                    <span className="map-legend-text">Средняя плотность</span>
                </div>
                <div className="map-legend-item">
                    <div className="map-legend-color heatmap-high"></div>
                    <span className="map-legend-text">Высокая плотность</span>
                </div>
            </div>
        </>
    );
};


export const Map = () => {
    return (
        <MapProvider>
            <div className="map-container" style={{ width: '100%', height: '100%', position: 'relative' }}>
                <MapUI />
                <div style={{ width: '100%', height: '100%' }}>
                    <MapGL />
                </div>
            </div>
        </MapProvider>
    );
};