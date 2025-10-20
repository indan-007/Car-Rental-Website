import React from "react";
import { assets } from "../assets/assets";
import { motion } from "motion/react";

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut", when: "beforeChildren", staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const Banner = () => {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      className="flex flex-col md:flex-row md:items-center items-center justify-between px-8 md:pl-14 pt-10 bg-gradient-to-r from-[#0558FE] to-[#A9CFFF] max-w-6xl mx-3 md:mx-auto rounded-2xl overflow-hidden"
    >
      <div className="text-white md:w-1/2">
        <motion.h2 variants={itemVariants} className="text-3xl font-medium">
          Do You Own a Luxury Car?
        </motion.h2>
        <motion.p variants={itemVariants} className="mt-2">
          Monetize your vehicle effortlessly by listing it on CarRental.
        </motion.p>
        <motion.p variants={itemVariants} className="max-w-2xl">
          We take care of insurance, driver verification and secure payments -
          so you can earn passive income, stress-free.
        </motion.p>

        <motion.button
          variants={itemVariants}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-6 py-2 bg-white hover:bg-slate-100 transition-all text-primary rounded-lg text-sm mt-4 cursor-pointer"
        >
          List your car
        </motion.button>
      </div>

      <motion.img
        variants={itemVariants}
        src={assets.banner_car_image}
        alt="car"
        className="max-h-60 md:ml-8 md:mt-0 mt-8 rounded-xl object-cover md:w-1/2"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.div>
  );
};

export default Banner;
