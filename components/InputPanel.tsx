import React, { useState } from 'react';
import type { FormState, InputFieldProps, DrawnObject, ObjectType } from '../types';

interface InputPanelProps {
    initialValues: FormState;
    onGenerate: (inputs: FormState) => void;
    onImageUpload: (file: File) => void;
    isCalculating: boolean;
    activeTool: ObjectType | null;
    setActiveTool: (tool: ObjectType | null) => void;
    setDrawnObjects: (objects: DrawnObject[]) => void;
    hasPlanImage: boolean;
}

const InputField: React.FC<InputFieldProps> = ({label, id, ...props}) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
        <input 
            id={id}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
            {...props}
        />
    </div>
);

const ToolButton: React.FC<{
    label: string;
    tool: ObjectType;
    activeTool: ObjectType | null;
    onClick: () => void;
    disabled: boolean;
    children: React.ReactNode;
}> = ({ label, tool, activeTool, onClick, disabled, children }) => (
     <button 
        type="button" 
        onClick={onClick} 
        disabled={disabled}
        className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-lg transition ${
            activeTool === tool 
                ? 'bg-cyan-600 text-white shadow-md' 
                : 'bg-gray-600 hover:bg-gray-500 text-gray-300'
        } disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed`}
    >
        {children}
        {label}
    </button>
);


const InputPanel: React.FC<InputPanelProps> = ({ initialValues, onGenerate, onImageUpload, isCalculating, activeTool, setActiveTool, setDrawnObjects, hasPlanImage }) => {
    const [formState, setFormState] = useState<FormState>(initialValues);
    const [fileName, setFileName] = useState<string>('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormState(prevState => ({
            ...prevState,
            [id]: value
        }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setFileName(file.name);
            onImageUpload(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onGenerate(formState);
    };
    
    const handleToolToggle = (tool: ObjectType) => {
        setActiveTool(activeTool === tool ? null : tool);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold text-white border-b-2 border-cyan-500 pb-2 mb-4">Parameters</h2>
                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputField label="Latitude" id="lat" type="number" step="0.0001" value={formState.lat} onChange={handleChange} required />
                        <InputField label="Longitude" id="lng" type="number" step="0.0001" value={formState.lng} onChange={handleChange} required />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputField label="Date" id="date" type="date" value={formState.date} onChange={handleChange} required />
                        <InputField label="Time" id="time" type="time" value={formState.time} onChange={handleChange} required />
                    </div>
                </div>
            </div>

            <div>
                <h2 className="text-2xl font-semibold text-white border-b-2 border-cyan-500 pb-2 mb-4">Floor Plan & Objects</h2>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="plan-upload" className="block text-sm font-medium text-gray-400 mb-1">Upload Image</label>
                        <label className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white cursor-pointer flex items-center justify-center hover:bg-gray-600">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
                            {fileName || 'Choose a file...'}
                            <input id="plan-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                        </label>
                    </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                       <InputField label="Pixels per Meter" id="planScale" type="number" step="1" value={formState.planScale} onChange={handleChange} required />
                       <InputField label="North Direction (°)" id="northOffset" type="number" step="1" value={formState.northOffset} onChange={handleChange} required />
                    </div>
                     <InputField label="Object Height (meters)" id="objectHeight" type="number" step="0.1" value={formState.objectHeight} onChange={handleChange} required />

                    <div className="pt-2 space-y-2">
                        <label className="block text-sm font-medium text-gray-400">Drawing Tools</label>
                        <div className="flex gap-2">
                            <ToolButton label="Building" tool="Building" activeTool={activeTool} onClick={() => handleToolToggle('Building')} disabled={!hasPlanImage}>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm10 3a1 1 0 100-2H6a1 1 0 100 2h8z" clipRule="evenodd" /></svg>
                            </ToolButton>
                             <ToolButton label="Tree" tool="Tree" activeTool={activeTool} onClick={() => handleToolToggle('Tree')} disabled={!hasPlanImage}>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                            </ToolButton>
                        </div>
                         <button type="button" onClick={() => { setDrawnObjects([]); setActiveTool(null); }} disabled={!hasPlanImage} className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded-lg transition disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed mt-2">
                            Clear All Objects
                        </button>
                    </div>
                </div>
            </div>

            <button
                type="submit"
                disabled={isCalculating}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center shadow-lg transform hover:scale-105"
            >
                {isCalculating ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Calculating...
                    </>
                ) : 'Generate Shadow Study'}
            </button>
        </form>
    );
};

export default InputPanel;