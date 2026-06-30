/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';

interface DecisionScreenProps {
  onAccept: () => void;
  onDecline: () => void;
}

export default function DecisionScreen({ onAccept, onDecline }: DecisionScreenProps) {
  return (
    <motion.div
      id="decision-screen"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-xl mx-auto px-6 text-center select-none"
    >
      {/* Subtle physical Divider */}
      <div id="decision-divider" className="w-12 h-[1px] bg-[#2B2B2B] mx-auto mb-8" />

      {/* Beta description text */}
      <div id="decision-text" className="space-y-4 mb-12">
        <p className="text-gray-400 font-light text-sm md:text-base tracking-wide uppercase font-mono">
          [ DEPLOYMENT IN PROGRESS ]
        </p>
        <h3 className="font-serif text-xl md:text-2xl text-[#F2F2F2] font-medium leading-relaxed">
          We're opening the first private beta.
        </h3>
        <p className="text-gray-400 font-light text-sm md:text-base max-w-sm mx-auto leading-relaxed">
          A very small group will experience what we've been building. Today, that choice is yours.
        </p>
      </div>

      {/* Premium Buttons */}
      <div id="decision-controls" className="flex flex-col sm:flex-row items-center justify-center gap-6 md:gap-8 max-w-md mx-auto">
        
        {/* Accept Button: Tactile luxury control */}
        <button
          id="btn-accept-invitation"
          onClick={onAccept}
          className="group relative w-full sm:w-56 h-14 bg-[#0A0A0A] border border-[#2B2B2B] text-xs font-display tracking-[0.25em] text-[#F2F2F2] uppercase overflow-hidden cursor-pointer transition-all duration-500 rounded-none hover:border-[#1F302E]"
        >
          {/* Subtle green accent outline inside */}
          <div className="absolute inset-[1px] border border-transparent group-hover:border-[#1F302E]/40 transition-colors duration-500" />
          
          {/* Green soft expansion background */}
          <div className="absolute inset-0 bg-radial from-[#1F302E]/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none scale-75 group-hover:scale-110 transform duration-1000" />

          {/* Tiny light reflection sweep using Framer Motion */}
          <motion.div 
            className="absolute top-0 bottom-0 w-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 pointer-events-none"
            initial={{ left: '-100%' }}
            whileHover={{ left: '100%' }}
            transition={{ duration: 1.0, ease: 'easeInOut' }}
          />

          {/* Label */}
          <span className="relative z-10 flex items-center justify-center gap-2">
            Accept Invitation
            <span className="inline-block w-1.5 h-1.5 bg-[#1F302E] group-hover:bg-[#2ebd9a] transition-colors duration-500 rounded-full" />
          </span>
        </button>

        {/* Decline Button: Minimal white outline */}
        <button
          id="btn-decline-invitation"
          onClick={onDecline}
          className="w-full sm:w-56 h-14 border border-[#2B2B2B] bg-transparent text-xs font-display tracking-[0.25em] text-gray-400 uppercase cursor-pointer rounded-none hover:border-[#F2F2F2] hover:text-[#F2F2F2] opacity-80 hover:opacity-100 transition-all duration-500"
        >
          Decline
        </button>
      </div>
    </motion.div>
  );
}
