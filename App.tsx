import React, { useState, useCallback, useEffect } from 'react';
import SunCalc from 'suncalc';
import type { SunPosition, FormState, DrawnObject, ObjectType } from './types';
import InputPanel from './components/InputPanel';
import ResultsDisplay from './components/ResultsDisplay';
import ShadowViz from './components/ShadowViz';

const App: React.FC = () => {
    const [sunPosition, setSunPosition] = useState<SunPosition | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isCalculating, setIsCalculating] = useState<boolean>(true);
    const [planImage, setPlanImage] = useState<string | null>(null);
    const [planDimensions, setPlanDimensions] = useState<{width: number, height: number} | null>(null);
    const [formState, setFormState] = useState<FormState | null>(null);

    // New state for multiple drawn objects
    const [drawnObjects, setDrawnObjects] = useState<DrawnObject[]>([]);
    const [activeTool, setActiveTool] = useState<ObjectType | null>(null);


    const now = new Date();
    const defaultDate = now.toISOString().split('T')[0];
    const defaultTime = now.toTimeString().split(' ')[0].substring(0, 5);

    const initialFormState: FormState = {
        lat: '34.0522', // Los Angeles
        lng: '-118.2437',
        date: defaultDate,
        time: defaultTime,
        objectHeight: '10', // Default height for new objects
        planScale: '50', // Default: 50 pixels = 1 meter
        northOffset: '0', // Default: North is up
    };
    
    const handleGenerate = useCallback((inputs: FormState) => {
        setIsCalculating(true);
        setError(null);
        setFormState(inputs);
        
        try {
            const lat = parseFloat(inputs.lat);
            const lng = parseFloat(inputs.lng);
            const height = parseFloat(inputs.objectHeight);

            if (isNaN(lat) || isNaN(lng) || isNaN(height)) {
                throw new Error("Please enter valid numbers for location and height.");
            }
            if(lat < -90 || lat > 90 || lng < -180 || lng > 180) {
                throw new Error("Latitude must be between -90 and 90, Longitude between -180 and 180.");
            }
            if (height <= 0) {
                throw new Error("Object height must be a positive number.");
            }

            const [hour, minute] = inputs.time.split(':').map(Number);
            if (isNaN(hour) || isNaN(minute)) {
                throw new Error("Invalid time format.");
            }

            // Estimate timezone offset from longitude (15 degrees per hour).
            // This correctly interprets the user-entered time as local to the specified longitude.
            const timezoneOffsetHours = Math.round(lng / 15.0);
            const utcHour = hour - timezoneOffsetHours;

            // Construct the date object in UTC to avoid local browser timezone issues.
            const fullDate = new Date(`${inputs.date}T00:00:00.000Z`);
            fullDate.setUTCHours(utcHour, minute);
            
            if (isNaN(fullDate.getTime())) {
                throw new Error("Invalid date or time provided.");
            }

            const sunPosRad = SunCalc.getPosition(fullDate, lat, lng);
            
            const azimuthDegrees = sunPosRad.azimuth * (180 / Math.PI);
            const azimuthFromNorth = (azimuthDegrees + 180) % 360;

            const altitudeDegrees = sunPosRad.altitude * (180 / Math.PI);
            const newSunPosition: SunPosition = { altitude: altitudeDegrees, azimuth: azimuthFromNorth };
            setSunPosition(newSunPosition);

        } catch (e: any) {
            setError(e.message || "An unexpected error occurred.");
            setSunPosition(null);
        } finally {
            setIsCalculating(false);
        }
    }, []);

    const handleImageUpload = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const imageUrl = e.target?.result as string;
            setPlanImage(imageUrl);
            setDrawnObjects([]); // Clear objects when new image is uploaded
            
            const img = new Image();
            img.onload = () => {
                setPlanDimensions({ width: img.naturalWidth, height: img.naturalHeight });
            };
            img.src = imageUrl;
        };
        reader.readAsDataURL(file);
    };

    useEffect(() => {
        handleGenerate(initialFormState);
         // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col p-4 md:p-8">
            <header className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-bold text-cyan-400 tracking-tight">
                    SunSketch
                </h1>
                <p className="text-lg text-gray-400 mt-2">Instant Sun & Shadow Analysis</p>
            </header>

            <main className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 bg-gray-800 p-6 rounded-2xl shadow-lg self-start">
                    <InputPanel 
                        initialValues={initialFormState}
                        onGenerate={handleGenerate}
                        onImageUpload={handleImageUpload}
                        isCalculating={isCalculating}
                        activeTool={activeTool}
                        setActiveTool={setActiveTool}
                        setDrawnObjects={setDrawnObjects}
                        hasPlanImage={!!planImage}
                    />
                </div>
                
                <div className="lg:col-span-2 bg-gray-800 p-6 rounded-2xl shadow-lg flex flex-col gap-6">
                    <ResultsDisplay 
                        sunPosition={sunPosition}
                        formState={formState}
                        error={error}
                    />
                    <div className="flex-grow bg-gray-900/50 p-4 rounded-xl border border-gray-700 min-h-[400px] lg:min-h-0">
                      <ShadowViz 
                          sunPosition={sunPosition}
                          planImage={planImage}
                          planDimensions={planDimensions}
                          formState={formState}
                          drawnObjects={drawnObjects}
                          setDrawnObjects={setDrawnObjects}
                          activeTool={activeTool}
                      />
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;