/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExperienceStep } from './types';
import { ambientAudio } from './audio';
import Starfield from './components/Starfield';
import PersonalMessage from './components/PersonalMessage';
import DecisionScreen from './components/DecisionScreen';

export default function App() {
  const [isEntered, setIsEntered] = useState(false);
  const [step, setStep] = useState<ExperienceStep>(ExperienceStep.GATE);
  const [isMuted, setIsMuted] = useState(false);
  const [logo1Failed, setLogo1Failed] = useState(false);
  const [logo2Failed, setLogo2Failed] = useState(false);
  const [foundersFailed, setFoundersFailed] = useState(false);

  // Time durations for automated progression (in milliseconds)
  const stepDurations: Record<number, number> = {
    [ExperienceStep.DARKNESS]: 4000,          // 4s
    [ExperienceStep.SHRIKS_LOGO]: 11000,       // 11s (longer to allow typewriting to finish)
    [ExperienceStep.PERSONAL_MESSAGE]: 26000,  // 26s (plenty of time to read before auto-advancing)
  };

  // Timer reference
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-advance logic
  useEffect(() => {
    if (!isEntered) return;

    // Clear any existing timers
    if (timerRef.current) clearTimeout(timerRef.current);

    const duration = stepDurations[step];
    if (duration) {
      timerRef.current = setTimeout(() => {
        advanceStep();
      }, duration);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [step, isEntered]);

  const advanceStep = () => {
    setStep((currentStep) => {
      if (currentStep === ExperienceStep.DARKNESS) return ExperienceStep.SHRIKS_LOGO;
      if (currentStep === ExperienceStep.SHRIKS_LOGO) return ExperienceStep.PERSONAL_MESSAGE;
      if (currentStep === ExperienceStep.PERSONAL_MESSAGE) return ExperienceStep.THE_DECISION;
      return currentStep;
    });
  };

  // Manual skipping / proceeding by clicking anywhere
  const handlePageClick = (e: MouseEvent) => {
    // Prevent skip if clicking on action buttons or mute control
    const target = e.target as HTMLElement;
    if (
      target.closest('button') || 
      target.closest('#btn-accept-invitation') || 
      target.closest('#btn-decline-invitation') ||
      step === ExperienceStep.THE_DECISION ||
      step === ExperienceStep.ACCEPTED_WARP ||
      step === ExperienceStep.DECLINED_SILENCE ||
      step === ExperienceStep.GATE
    ) {
      return;
    }
    
    // Proceed to next step immediately
    advanceStep();
  };

  // Handle Entrance Gate
  const handleEnter = () => {
    setIsEntered(true);
    setStep(ExperienceStep.DARKNESS);
    ambientAudio.play();
  };

  // Toggle Mute
  const handleToggleMute = () => {
    if (isMuted) {
      ambientAudio.unmute();
    } else {
      ambientAudio.mute();
    }
    setIsMuted(!isMuted);
  };

  // Handle Accept Flow
  const handleAccept = () => {
    setStep(ExperienceStep.ACCEPTED_WARP);
    ambientAudio.warp();
    
    // Transition to the official url after 3.5 seconds of star warping
    setTimeout(() => {
      window.top!.location.href = 'https://universe.theshriks.space';
    }, 3500);
  };

  // Handle Decline Flow
  const handleDecline = () => {
    setStep(ExperienceStep.DECLINED_SILENCE);
    ambientAudio.decline();
  };

  // Header/Indicator text helper
  const getStepIndicator = () => {
    switch (step) {
      case ExperienceStep.DARKNESS: return '01 / 03';
      case ExperienceStep.SHRIKS_LOGO: return '02 / 03';
      case ExperienceStep.PERSONAL_MESSAGE: return '03 / 03';
      case ExperienceStep.THE_DECISION: return 'THE CHOICE';
      default: return '';
    }
  };

  return (
    <div
      id="root-container"
      onClick={handlePageClick}
      className={`relative w-full h-screen bg-[#0A0A0A] overflow-hidden flex flex-col justify-between select-none font-sans text-[#F2F2F2] transition-colors duration-1000 ${
        step === ExperienceStep.DECLINED_SILENCE ? 'cursor-none' : ''
      }`}
    >
      {/* Immersive Starfield Background */}
      {isEntered && (
        <Starfield
          warp={step === ExperienceStep.ACCEPTED_WARP}
          decline={step === ExperienceStep.DECLINED_SILENCE}
          intensity={step === ExperienceStep.PERSONAL_MESSAGE ? 0.3 : 1}
        />
      )}

      {/* Top Status Bar (Persistent but extremely minimalist) */}
      <AnimatePresence>
        {isEntered && step !== ExperienceStep.DECLINED_SILENCE && (
          <motion.header
            id="persistent-header"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ delay: 1.5, duration: 1.5 }}
            className="relative z-50 w-full px-8 py-6 flex items-center justify-between text-[10px] font-mono tracking-[0.2em] uppercase text-gray-400 pointer-events-auto"
          >
            <div id="shriks-tag" className="flex items-center gap-2">
              <span className="w-1 h-1 bg-[#1F302E] rounded-full animate-pulse" />
              <span>TRANSMISSION // PRIVATE</span>
            </div>
            
            <div id="header-controls" className="flex items-center gap-6">
              {getStepIndicator() && (
                <span id="step-indicator" className="hidden sm:inline-block border-r border-[#2B2B2B] pr-6 text-gray-500">
                  {getStepIndicator()}
                </span>
              )}
              <button
                id="btn-toggle-audio"
                onClick={handleToggleMute}
                className="hover:text-white cursor-pointer transition-colors duration-300"
              >
                {isMuted ? '[ AUDIO: MUTED ]' : '[ AUDIO: ACTIVE ]'}
              </button>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Main Cinematic Stage Area */}
      <main id="cinematic-stage" className="relative z-10 flex-grow w-full flex flex-col justify-center items-center">
        <AnimatePresence mode="wait">
          {/* STEP 0: Entrance Gate */}
          {step === ExperienceStep.GATE && (
            <motion.div
              id="gate-screen"
              key="gate"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, filter: 'blur(10px)' }}
              transition={{ duration: 1.8 }}
              className="flex flex-col items-center justify-center text-center px-6"
            >
              {/* Immersive Tech Gate */}
              <motion.button
                id="btn-enter-gate"
                onClick={handleEnter}
                className="group relative flex items-center justify-center w-28 h-28 cursor-pointer transition-all duration-700"
              >
                {/* Outer static ring */}
                <div className="absolute inset-0 border-[0.5px] border-[#1a1a1a] rounded-full group-hover:border-gray-600 transition-colors duration-1000" />
                
                {/* Slowly rotating brackets */}
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 30, ease: 'linear' }}
                  className="absolute inset-2 border border-transparent border-t-[#2B2B2B] border-b-[#2B2B2B] rounded-full group-hover:border-t-gray-400 group-hover:border-b-gray-400 transition-colors duration-1000" 
                />

                {/* Inner counter-rotating broken ring */}
                <motion.div 
                  animate={{ rotate: -360 }}
                  transition={{ repeat: Infinity, duration: 20, ease: 'linear' }}
                  className="absolute inset-6 border border-transparent border-l-[#333] border-r-[#333] rounded-full group-hover:border-l-gray-300 group-hover:border-r-gray-300 opacity-50 group-hover:opacity-100 transition-all duration-1000" 
                />

                {/* Center glowing diamond core */}
                <motion.div 
                  animate={{ scale: [0.9, 1.1, 0.9] }}
                  transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                  className="absolute w-1.5 h-1.5 bg-gray-500 rotate-45 group-hover:bg-white group-hover:shadow-[0_0_15px_rgba(255,255,255,0.8)] transition-all duration-700"
                />
                
                {/* Center diamond ping */}
                <div className="absolute w-1.5 h-1.5 bg-white/10 rotate-45 animate-ping group-hover:bg-white/30" />
              </motion.button>
              
              <div id="gate-label-container" className="mt-8 space-y-3">
                <h1 className="font-display text-xs tracking-[0.4em] uppercase text-[#F2F2F2] leading-none">
                  TRANSMISSION
                </h1>
                <p className="font-serif text-sm italic text-gray-400 tracking-wide">
                  Private invitation portal
                </p>
                <p className="font-mono text-[9px] tracking-widest text-gray-500 uppercase pt-4 animate-pulse">
                  Click to enter the universe
                </p>
              </div>
            </motion.div>
          )}

          {/* STEP 1: Complete Darkness / Starfield intro */}
          {step === ExperienceStep.DARKNESS && (
            <motion.div
              id="step-darkness"
              key="darkness"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5 }}
              className="text-center font-mono text-[10px] tracking-[0.3em] uppercase text-gray-500"
            >
              <p className="animate-pulse">[ Activating: Hyperspace Jump ]</p>
            </motion.div>
          )}

          {/* STEP 2: THE SHRIKS Logo Materializes */}
          {step === ExperienceStep.SHRIKS_LOGO && (
            <motion.div
              id="step-shriks-logo"
              key="shriks_logo"
              initial={{ opacity: 0, filter: 'blur(10px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -20, filter: 'blur(5px)' }}
              transition={{ duration: 3, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center justify-center text-center px-6"
            >
              {!logo1Failed ? (
                <img
                  id="img-shriks-logo"
                  src="/transmission-logo.png"
                  referrerPolicy="no-referrer"
                  onError={() => setLogo1Failed(true)}
                  className="w-full max-w-lg h-auto object-contain max-h-[50vh] select-none"
                  style={{ filter: 'none' }}
                  alt="TRANSMISSION Logo"
                />
              ) : (
                <h1 className="font-serif text-3xl md:text-4xl text-white font-semibold tracking-[0.25em] py-8">
                  TRANSMISSION
                </h1>
              )}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 0.9, y: 0 }}
                transition={{ delay: 2, duration: 2 }}
                className="mt-8 max-w-sm"
              >
                <motion.p 
                  className="font-serif text-base md:text-lg italic text-[#F2F2F2] leading-relaxed font-light"
                  initial="hidden"
                  animate="visible"
                  variants={{
                    visible: { transition: { delayChildren: 3.5, staggerChildren: 0.05 } }
                  }}
                >
                  {"We the founders of The Shriks have a transmission for you.".split("").map((char, index) => (
                    <motion.span
                      key={index}
                      variants={{
                        hidden: { opacity: 0 },
                        visible: { opacity: 1, transition: { duration: 0 } }
                      }}
                    >
                      {char}
                    </motion.span>
                  ))}
                </motion.p>
              </motion.div>
            </motion.div>
          )}



          {/* STEP 5: Personal Letter Narrative */}
          {step === ExperienceStep.PERSONAL_MESSAGE && (
            <motion.div
              id="step-personal-message"
              key="message"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2 }}
              className="w-full py-10"
            >
              <PersonalMessage />
            </motion.div>
          )}

          {/* STEP 6: The Final Decision screen */}
          {step === ExperienceStep.THE_DECISION && (
            <motion.div
              id="step-decision"
              key="decision"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2 }}
              className="w-full flex flex-col items-center"
            >

              <DecisionScreen onAccept={handleAccept} onDecline={handleDecline} />
            </motion.div>
          )}

          {/* STEP 7: Accepted Warp sequence */}
          {step === ExperienceStep.ACCEPTED_WARP && (
            <motion.div
              id="step-accept-warp"
              key="accept_warp"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center px-6"
            >
              {/* LokiAI logo softly illuminating in center of warp speed */}
              <motion.div
                animate={{ opacity: [0, 0.9, 0.4] }}
                transition={{ duration: 3.5, ease: 'easeInOut' }}
                className="flex flex-col items-center"
              >
                {!logo2Failed ? (
                  <img
                    id="img-lokiai-warp"
                    src="/transmission-logo.png"
                    referrerPolicy="no-referrer"
                    className="w-96 h-auto object-contain max-h-[35vh] select-none"
                    style={{ filter: 'none' }}
                    alt="Transmission"
                  />
                ) : (
                  <h2 className="font-display text-3xl text-white font-semibold tracking-[0.4em]">
                    TRANSMISSION
                  </h2>
                )}
                
                <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-gray-400 mt-6 animate-pulse">
                  [ COGNITIVE ALIGNMENT IN PROGRESS ]
                </p>
              </motion.div>
            </motion.div>
          )}

          {/* STEP 8: Declined fade into silence */}
          {step === ExperienceStep.DECLINED_SILENCE && (
            <motion.div
              id="step-decline-silence"
              key="decline_silence"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 3.5 }}
              className="text-center px-6 max-w-sm mx-auto"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 2.5 }}
                className="space-y-4"
              >
                <h4 className="font-serif text-xl md:text-2xl font-light text-gray-300">
                  We understand completely.
                </h4>
                <p className="font-serif text-sm italic text-gray-500">
                  Sometimes we like to hang out with people who aren't that bright... you know, just to see how the other half lives.
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer / Progression Hint (Extremely subtle, shown during narrative steps only) */}
      <AnimatePresence>
        {isEntered && 
         step !== ExperienceStep.THE_DECISION && 
         step !== ExperienceStep.ACCEPTED_WARP && 
         step !== ExperienceStep.DECLINED_SILENCE && (
          <motion.footer
            id="cinematic-footer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 2, duration: 1.5 }}
            className="relative z-50 w-full text-center pb-8 pt-4 select-none pointer-events-none"
          >
            <span className="font-mono text-[8px] tracking-[0.3em] uppercase text-gray-500 animate-pulse">
              [ Click anywhere to proceed ]
            </span>
          </motion.footer>
        )}
      </AnimatePresence>
    </div>
  );
}
