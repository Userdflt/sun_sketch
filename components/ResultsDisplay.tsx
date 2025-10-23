import React from 'react';
import type { SunPosition, FormState, ResultCardProps } from '../types';

interface ResultsDisplayProps {
    sunPosition: SunPosition | null;
    formState: FormState | null;
    error: string | null;
}

const ResultCard: React.FC<ResultCardProps> = ({title, value, unit, icon}) => (
    <div className="bg-gray-700/50 p-4 rounded-lg flex items-center space-x-4">
        <div className="text-cyan-400">{icon}</div>
        <div>
            <p className="text-sm text-gray-400">{title}</p>
            <p className="text-xl font-bold text-white">
                {value} <span className="text-base font-normal text-gray-300">{unit}</span>
            </p>
        </div>
    </div>
);


const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ sunPosition, formState, error }) => {
    if (error) {
        return (
            <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center">
                <h3 className="font-bold text-lg mb-1">Error</h3>
                <p>{error}</p>
            </div>
        );
    }

    if (!sunPosition || !formState) {
        return (
            <div className="text-center text-gray-500 p-4">
                <p>Enter parameters and click "Generate" to see the results.</p>
            </div>
        );
    }
    
    // Calculate shadow data directly in this component for a representative object
    const height = parseFloat(formState.objectHeight);
    let shadowLength = NaN;
    let shadowDirection = NaN;

    if (sunPosition && height > 0) {
        const altitudeRad = sunPosition.altitude * (Math.PI / 180);
        if (sunPosition.altitude > 0) {
            shadowLength = height / Math.tan(altitudeRad);
        } else {
            shadowLength = Infinity;
        }
        shadowDirection = (sunPosition.azimuth + 180) % 360;
    }
    
    const SunIcon = <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
    const ShadowIcon = <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>;
    
    return (
        <div>
             <h2 className="text-2xl font-semibold text-white mb-4">Results <span className="text-sm text-gray-400 font-normal">(for a {height}m object)</span></h2>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <ResultCard title="Sun Altitude" value={sunPosition.altitude.toFixed(2)} unit="°" icon={SunIcon} />
                <ResultCard title="Sun Azimuth" value={sunPosition.azimuth.toFixed(2)} unit="°" icon={SunIcon} />
                <ResultCard title="Shadow Length" value={isFinite(shadowLength) ? shadowLength.toFixed(2) : 'Infinite'} unit="m" icon={ShadowIcon} />
                <ResultCard title="Shadow Direction" value={shadowDirection.toFixed(2)} unit="°" icon={ShadowIcon} />
             </div>
        </div>
    );
};

export default ResultsDisplay;