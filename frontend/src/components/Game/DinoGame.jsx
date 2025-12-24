import React, { useState, useEffect } from 'react';
import { Trophy, Star, PawPrint, Ghost, PlayCircle } from 'lucide-react';
import Button from '../UI/Button';
import { playSynthSound } from '../../utils/soundEngine';

const DinoGame = () => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [score, setScore] = useState(0);
    const [isJumping, setIsJumping] = useState(false);
    const [dinoBottom, setDinoBottom] = useState(0);
    const [obstacleRight, setObstacleRight] = useState(-50);
    const [highScore, setHighScore] = useState(0);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.code === 'Space' || e.code === 'ArrowUp') && isPlaying && !isJumping) {
                jump();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isPlaying, isJumping]);

    const jump = () => {
        setIsJumping(true);
        playSynthSound('jump');
        let jumpHeight = 0;
        const upInterval = setInterval(() => {
            if (jumpHeight >= 60) {
                clearInterval(upInterval);
                const downInterval = setInterval(() => {
                    if (jumpHeight <= 0) {
                        clearInterval(downInterval);
                        setIsJumping(false);
                        setDinoBottom(0);
                    } else {
                        jumpHeight -= 5;
                        setDinoBottom(jumpHeight);
                    }
                }, 20);
            } else {
                jumpHeight += 5;
                setDinoBottom(jumpHeight);
            }
        }, 20);
    };

    useEffect(() => {
        let gameInterval;
        if (isPlaying) {
            gameInterval = setInterval(() => {
                setObstacleRight(prev => {
                    if (prev >= 350) { 
                        setScore(s => s + 1);
                        return -20;
                    }
                    return prev + 5;
                });
            }, 20);
        }
        return () => clearInterval(gameInterval);
    }, [isPlaying]);

    useEffect(() => {
        if (isPlaying && obstacleRight > 250 && obstacleRight < 290 && dinoBottom < 25) {
            setIsPlaying(false);
            playSynthSound('crash');
            if (score > highScore) setHighScore(score);
        }
    }, [obstacleRight, dinoBottom, isPlaying, score, highScore]);

    const startGame = () => {
        setScore(0);
        setObstacleRight(-50);
        setIsPlaying(true);
        setDinoBottom(0);
    };

    return (
        <div className="bg-gray-800/50 p-4 rounded-xl border border-white/10 flex flex-col items-center h-full relative overflow-hidden select-none">
            <div className="flex justify-between w-full mb-2 items-center z-10">
                <div className="text-xs text-gray-400 font-bold uppercase flex items-center gap-2"><Trophy size={14} className="text-yellow-500"/> Dino Sprint</div>
                <div className="text-xs font-mono text-white">Score: {score} | HI: {highScore}</div>
            </div>

            <div className="flex-1 w-full relative bg-gray-900 rounded-lg border-b-4 border-gray-600 overflow-hidden" onClick={() => isPlaying && !isJumping && jump()}>
                <div className="absolute top-2 right-10 text-yellow-100 opacity-50"><Star size={10}/></div>
                <div className="absolute top-5 left-10 text-yellow-100 opacity-30"><Star size={8}/></div>
                <div className="absolute left-4 w-8 h-8 flex items-center justify-center transition-none" style={{ bottom: `${dinoBottom}px` }}>
                    <PawPrint size={24} className="text-green-400" />
                </div>
                <div className="absolute bottom-0 w-6 h-8 flex items-end justify-center" style={{ right: `${obstacleRight}px` }}>
                    <Ghost size={20} className="text-red-500"/>
                </div>
                {!isPlaying && (
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-20">
                        <p className="text-white font-bold mb-2">{score > 0 ? "Game Over!" : "Dino Run"}</p>
                        <Button onClick={startGame} variant="success" className="text-xs px-4 py-2"><PlayCircle size={16} /> {score > 0 ? "Tentar De Novo" : "Jogar"}</Button>
                        <p className="text-[10px] text-gray-400 mt-2">Espaço ou Clique para Pular</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DinoGame;