/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';

const letterLines = [
  'You are personally invited.',
  'Because long before LokiAI became a product...',
  'You believed in us.',
  'You supported us.',
  'You challenged our ideas.',
  'You stayed when there was nothing to show.',
  'This invitation is simply our way of saying—',
  'Thank you.',
];

export default function PersonalMessage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 1.4, // Timed delays between lines
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: 1.6,
        ease: [0.16, 1, 0.3, 1], // Heavy ease-out
      },
    },
  };

  return (
    <motion.div
      id="personal-message-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-2xl mx-auto px-6 text-center select-none"
    >
      <div className="space-y-6 md:space-y-8 font-sans">
        {letterLines.map((line, idx) => {
          const isHighlight = idx === 0 || idx === 7; // Highlight "You are personally invited." and "Thank you."
          const isMainSubText = idx === 2 || idx === 3 || idx === 4 || idx === 5;

          return (
            <motion.p
              id={`letter-line-${idx}`}
              key={idx}
              variants={itemVariants}
              className={`
                text-[#F2F2F2] leading-relaxed tracking-wide transition-colors duration-1000
                ${isHighlight ? 'font-serif text-2xl md:text-3xl font-medium tracking-normal text-white' : ''}
                ${isMainSubText ? 'text-sm md:text-base text-gray-400 font-light' : ''}
                ${!isHighlight && !isMainSubText ? 'text-base md:text-lg text-gray-300 font-light' : ''}
              `}
            >
              {line}
            </motion.p>
          );
        })}
      </div>
    </motion.div>
  );
}
