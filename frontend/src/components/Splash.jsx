import { motion } from 'framer-motion';

export default function Splash() {
  return (
    <div className="h-full flex items-center justify-center bg-bg">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-3"
      >
        <span className="text-accent text-3xl font-semibold tracking-tight">again</span>
        <div className="flex gap-1">
          {[0,1,2].map(i => (
            <motion.div
              key={i}
              className="w-1 h-1 rounded-full bg-muted"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
