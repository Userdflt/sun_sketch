import React, { useRef, useState, useEffect } from 'react';
import type { SunPosition, FormState, Point, DrawnObject, ObjectType, BuildingObject, TreeObject } from '../types';

interface ShadowVizProps {
    sunPosition: SunPosition | null;
    planImage: string | null;
    planDimensions: { width: number; height: number } | null;
    formState: FormState | null;
    drawnObjects: DrawnObject[];
    setDrawnObjects: (objects: DrawnObject[]) => void;
    activeTool: ObjectType | null;
}

// Helper function to convert SVG points array to string
const pointsToString = (points: Point[]): string => {
    return points.map(p => `${p.x},${p.y}`).join(' ');
}

// Graham scan algorithm for convex hull
const convexHull = (points: Point[]): Point[] => {
    if (points.length <= 3) return points;

    // Find pivot (lowest y, then lowest x)
    let pivot = points[0];
    for (let i = 1; i < points.length; i++) {
        if (points[i].y < pivot.y || (points[i].y === pivot.y && points[i].x < pivot.x)) {
            pivot = points[i];
        }
    }
    
    // Sort points by polar angle with pivot
    const sortedPoints = points.slice().sort((a, b) => {
        const order = (a.x - pivot.x) * (b.y - pivot.y) - (a.y - pivot.y) * (b.x - pivot.x);
        if (order === 0) { // Collinear: sort by distance
            return (Math.hypot(a.x - pivot.x, a.y - pivot.y)) - (Math.hypot(b.x - pivot.x, b.y - pivot.y));
        }
        return order > 0 ? -1 : 1;
    });

    const hull: Point[] = [sortedPoints[0], sortedPoints[1]];

    for (let i = 2; i < sortedPoints.length; i++) {
        let top = hull.pop()!;
        while (hull.length > 0) {
            const nextToTop = hull[hull.length - 1];
            const crossProduct = (top.x - nextToTop.x) * (sortedPoints[i].y - nextToTop.y) - (top.y - nextToTop.y) * (sortedPoints[i].x - nextToTop.x);
            if (crossProduct >= 0) { // Left turn or collinear
                hull.push(top);
                break;
            }
            top = hull.pop()!;
        }
        hull.push(sortedPoints[i]);
    }

    return hull;
}

const ShadowViz: React.FC<ShadowVizProps> = ({ sunPosition, planImage, planDimensions, formState, drawnObjects, setDrawnObjects, activeTool }) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const [wipPoints, setWipPoints] = useState<Point[]>([]);

    useEffect(() => {
        // Finalize drawing when tool is deactivated
        if (!activeTool && wipPoints.length > 0) {
            if (wipPoints.length > 2) {
                 const newBuilding: BuildingObject = {
                    id: Date.now().toString(),
                    type: 'Building',
                    points: [...wipPoints],
                    height: parseFloat(formState?.objectHeight || '10')
                };
                setDrawnObjects([...drawnObjects, newBuilding]);
            }
            setWipPoints([]);
        }
    }, [activeTool, wipPoints, drawnObjects, setDrawnObjects, formState]);


    const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
        if (!activeTool || !svgRef.current || !formState) return;

        const svg = svgRef.current;
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const svgPoint = pt.matrixTransform(svg.getScreenCTM()?.inverse());

        if (activeTool === 'Building') {
            setWipPoints([...wipPoints, svgPoint]);
        } else if (activeTool === 'Tree') {
            if (wipPoints.length === 0) {
                setWipPoints([svgPoint]); // Set center
            } else {
                const center = wipPoints[0];
                const radius = Math.hypot(svgPoint.x - center.x, svgPoint.y - center.y);
                const newTree: TreeObject = {
                    id: Date.now().toString(),
                    type: 'Tree',
                    center,
                    radius,
                    height: parseFloat(formState.objectHeight)
                };
                setDrawnObjects([...drawnObjects, newTree]);
                setWipPoints([]); // Reset for next tree
            }
        }
    };
    
    if (!planImage || !planDimensions) {
        return (
            <div className="flex items-center justify-center h-full text-gray-500">
                <p>Upload a floor plan to begin.</p>
            </div>
        );
    }

    const getCursor = () => {
        if (activeTool) return 'crosshair';
        return 'default';
    }
    
    const calculateShadow = (points: Point[], height: number) => {
        if (!sunPosition || !formState) return [];
        const scale = parseFloat(formState.planScale);
        const northOffset = parseFloat(formState.northOffset);

        const altitudeRad = sunPosition.altitude * (Math.PI / 180);
        let shadowLengthMeters = sunPosition.altitude > 0 ? height / Math.tan(altitudeRad) : Infinity;
        
        const shadowDirectionDegrees = (sunPosition.azimuth + 180) % 360;
        const shadowAngleRad = (shadowDirectionDegrees - northOffset) * (Math.PI / 180);

        let shadowLengthPx = isFinite(shadowLengthMeters) 
            ? shadowLengthMeters * scale 
            : Math.max(planDimensions.width, planDimensions.height) * 2;

        const dx = shadowLengthPx * Math.sin(shadowAngleRad);
        const dy = -shadowLengthPx * Math.cos(shadowAngleRad);

        const shadowPoints = points.map(p => ({ x: p.x + dx, y: p.y + dy }));
        return convexHull([...points, ...shadowPoints]);
    };
    
    const getCirclePoints = (center: Point, radius: number, segments = 16): Point[] => {
        const points: Point[] = [];
        for (let i = 0; i < segments; i++) {
            const angle = (i / segments) * 2 * Math.PI;
            points.push({
                x: center.x + radius * Math.cos(angle),
                y: center.y + radius * Math.sin(angle),
            });
        }
        return points;
    };


    return (
        <div className="w-full h-full flex items-center justify-center">
            <svg ref={svgRef} viewBox={`0 0 ${planDimensions.width} ${planDimensions.height}`} className="max-w-full max-h-full" onClick={handleClick} style={{ cursor: getCursor() }}>
                <image href={planImage} width={planDimensions.width} height={planDimensions.height} />
                
                {/* Render shadows first */}
                {drawnObjects.map(obj => {
                    let shadowHull: Point[] = [];
                    if (obj.type === 'Building') {
                        shadowHull = calculateShadow(obj.points, obj.height);
                    } else if (obj.type === 'Tree') {
                        const circlePoints = getCirclePoints(obj.center, obj.radius);
                        shadowHull = calculateShadow(circlePoints, obj.height);
                    }
                    return shadowHull.length > 2 ? <polygon key={`${obj.id}-shadow`} points={pointsToString(shadowHull)} fill="rgba(0,0,0,0.5)" /> : null;
                })}

                {/* Render objects */}
                {drawnObjects.map(obj => {
                    if (obj.type === 'Building') {
                        return <polygon key={obj.id} points={pointsToString(obj.points)} fill="rgba(56, 189, 248, 0.6)" stroke="#38bdf8" strokeWidth="2" />;
                    } else if (obj.type === 'Tree') {
                        return <circle key={obj.id} cx={obj.center.x} cy={obj.center.y} r={obj.radius} fill="rgba(22, 163, 74, 0.7)" stroke="#16a34a" strokeWidth="2" />;
                    }
                    return null;
                })}
                
                {/* Render work-in-progress drawing */}
                {wipPoints.length > 0 && activeTool === 'Building' && (
                    <polyline points={pointsToString(wipPoints)} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4" />
                )}
                {wipPoints.map((point, index) => (
                    <circle key={`wip-${index}`} cx={point.x} cy={point.y} r="4" fill="#f59e0b" />
                ))}

                {!activeTool && drawnObjects.length === 0 && (
                    <text x={planDimensions.width / 2} y={planDimensions.height / 2} textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize="20" fontWeight="bold" style={{pointerEvents: 'none'}}>
                        Select a drawing tool to begin.
                    </text>
                )}
            </svg>
        </div>
    );
};

export default ShadowViz;