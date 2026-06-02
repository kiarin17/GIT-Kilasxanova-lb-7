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
                    zoom: 13,
                    key: 'efb4c0d7-46d3-4b73-9bb2-70d9b27250e2',
                    style: 'ffc2e538-585f-4a0b-8e57-a5b36b5ef09d',
                    pitch: 55,
                    maxPitch: 70,
                    lowZoomMaxPitch: 45,
                    trafficControl: true, 
                    trafficOn: true 
                });

                const source = new mapglAPI.GeoJsonSource(map, {
                    data: limitedDtpData,
                    attributes: { visible: true }
                });

                // const heatmapLayer = {
                //     id: 'dtp-heatmap-layer',
                //     filter: ['match', ['sourceAttr', 'visible'], [true], true, false],
                //     type: 'heatmap',
                //     style: {
                //         color: [
                //             'interpolate',
                //             ['linear'],
                //             ['heatmap-density'],
                //             0, 'rgba(0, 0, 0, 0)',
                //             0.1, 'rgba(0, 100, 255, 0.5)',
                //             0.3, 'rgba(0, 200, 255, 0.7)',
                //             0.5, 'rgba(100, 255, 100, 0.8)',
                //             0.7, 'rgba(255, 200, 0, 0.9)',
                //             0.9, 'rgba(255, 100, 0, 1)',
                //             1, 'rgba(255, 0, 0, 1)'
                //         ],
                //         radius: 25,
                //         intensity: 0.7,
                //         opacity: 0.8
                //     }
                // };

                // map.on('styleload', () => {
                //     map.addLayer(heatmapLayer);
                //     console.log('Тепловая карта ДТП добавлена');
                // });

            
                map.on('trafficload', () => {
                    console.log('Слой пробок загружен');
                });

                map.on('trafficupdate', (data) => {
                    console.log('Данные пробок обновлены', data);
                });

                map.on('trafficshow', () => {
                    console.log('Пробки показаны');
                });

                map.on('traffichide', () => {
                    console.log('Пробки скрыты');
                });

                setMapInstance(map);
                console.log('Карта успешно создана с включенными пробками');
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
    const [currentPreset, setCurrentPreset] = useState('normal');
    const [trafficEnabled, setTrafficEnabled] = useState(true);
    const [globeEnabled, setGlobeEnabled] = useState(false);
    const [immersiveRoadsEnabled, setImmersiveRoadsEnabled] = useState(false);
    const [trafficScore, setTrafficScore] = useState(null);

    const setPreset = (preset) => {
        if (mapInstance) {
            mapInstance.patchStyleState({ graphicsPreset: preset });
            setCurrentPreset(preset);
            console.log('Графический режим:', preset);
        }
    };


    const toggleTraffic = () => {
        if (mapInstance) {
            if (trafficEnabled) {
               
                mapInstance.hideTraffic();
                console.log('Пробки скрыты');
            } else {
                
                mapInstance.showTraffic();
                console.log('Пробки показаны');
            }
          
            setTrafficEnabled(!trafficEnabled);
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

    

    // Синхронизация состояния кнопки с реальным состоянием пробок на карте
    useEffect(() => {
        if (mapInstance) {
            // Проверяем текущее состояние пробок
            if (mapInstance.isTrafficOn) {
                const isOn = mapInstance.isTrafficOn();
                setTrafficEnabled(isOn);
            }
            
            // Подписываемся на события показа/скрытия пробок
            const handleTrafficShow = () => {
                setTrafficEnabled(true);
                console.log('Событие: пробки показаны');
            };
            
            const handleTrafficHide = () => {
                setTrafficEnabled(false);
                console.log('Событие: пробки скрыты');
            };
            
            if (mapInstance.on) {
                mapInstance.on('trafficshow', handleTrafficShow);
                mapInstance.on('traffichide', handleTrafficHide);
            }
            
            return () => {
                if (mapInstance.off && mapInstance.on) {
                    mapInstance.off('trafficshow', handleTrafficShow);
                    mapInstance.off('traffichide', handleTrafficHide);
                }
            };
        }
    }, [mapInstance]);

    // Подписываемся на события оценки пробок
    useEffect(() => {
        if (mapInstance) {
            const handleTrafficScore = (event) => {
                // Извлекаем score из объекта события
                let score = event;
                if (event && typeof event === 'object' && event.score !== undefined) {
                    score = event.score;
                }
                if (typeof score === 'number') {
                    setTrafficScore(score);
                    console.log('Текущая оценка пробок:', score);
                } else if (typeof score === 'string' && !isNaN(parseFloat(score))) {
                    setTrafficScore(parseFloat(score));
                }
            };

            if (mapInstance.on) {
                mapInstance.on('trafficscore', handleTrafficScore);
                
                mapInstance.on('trafficupdate', (data) => {
                    console.log('Обновление пробок:', data);
                    if (data && typeof data === 'object') {
                        if (data.score !== undefined) {
                            const score = typeof data.score === 'number' ? data.score : parseFloat(data.score);
                            if (!isNaN(score)) {
                                setTrafficScore(score);
                            }
                        }
                    }
                });
            }

            return () => {
                if (mapInstance.off && mapInstance.on) {
                    mapInstance.off('trafficscore', handleTrafficScore);
                }
            };
        }
    }, [mapInstance]);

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
                        Пробки {trafficEnabled ? 'вкл' : 'выкл'}
                    </button>
                    <button 
                        className={`map-toggle-btn ${globeEnabled ? 'active' : ''}`}
                        onClick={toggleGlobe}
                        style={{ marginTop: '8px' }}
                    >
                        Глобус {globeEnabled ? 'вкл' : 'выкл'}
                    </button>
                    <button 
                        className={`map-toggle-btn ${immersiveRoadsEnabled ? 'active' : ''}`}
                        onClick={toggleImmersiveRoads}
                        style={{ marginTop: '8px' }}
                    >
                        Иммерсивные дороги {immersiveRoadsEnabled ? 'вкл' : 'выкл'}
                    </button>
                </div>

                
            </div>

            {/* Правая панель с зумом */}
            <div style={{
                position: 'absolute',
                right: '20px',
                bottom: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                zIndex: 1000
            }}>
                <button 
                    onClick={zoomIn}
                    style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '4px',
                        backgroundColor: 'white',
                        border: '1px solid #ccc',
                        cursor: 'pointer',
                        fontSize: '20px',
                        fontWeight: 'bold',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                        zIndex: 1000
                    }}
                >
                    +
                </button>
                <button 
                    onClick={zoomOut}
                    style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '4px',
                        backgroundColor: 'white',
                        border: '1px solid #ccc',
                        cursor: 'pointer',
                        fontSize: '20px',
                        fontWeight: 'bold',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                        zIndex: 1000
                    }}
                >
                    −
                </button>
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