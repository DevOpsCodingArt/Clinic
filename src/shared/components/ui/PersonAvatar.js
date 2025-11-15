import React from 'react';

// Modern person avatar component with professional SVG illustrations
export const PersonAvatar = ({
  role = 'patient', // 'patient', 'doctor', 'staff'
  gender = 'male', // 'male', 'female', 'other'
  size = 'md', // 'sm', 'md', 'lg', 'xl'
  imageUrl = null, // Optional image URL - if provided, shows image instead of SVG
  className = ''
}) => {
  // Size mappings
  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-20 h-20'
  };

  // Color schemes based on gender
  const getColorScheme = () => {
    if (gender === 'Male' || gender === 'male') {
      return 'from-blue-500 to-indigo-600';
    } else if (gender === 'Female' || gender === 'female') {
      return 'from-pink-500 to-rose-600';
    } else {
      return 'from-purple-500 to-violet-600';
    }
  };

  // Get SVG illustration based on role and gender
  const getSVG = () => {
    const normalizedGender = (gender || '').toLowerCase();
    const normalizedRole = (role || '').toLowerCase();

    // Patient SVGs - Professional silhouettes
    if (normalizedRole === 'patient') {
      if (normalizedGender === 'male') {
        // Male Patient - Professional man silhouette
        return (
          <svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
            <path d="M256 256c52.805 0 96-43.195 96-96s-43.195-96-96-96-96 43.195-96 96 43.195 96 96 96zm0 48c-63.598 0-192 32.402-192 96v48h384v-48c0-63.598-128.402-96-192-96z" fill="white"/>
          </svg>
        );
      } else if (normalizedGender === 'female') {
        // Female Patient - Professional woman silhouette
        return (
          <svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
            <path d="M256 64c-44.2 0-80 35.8-80 80 0 33.2 20.4 61.7 49.3 73.7-4.1 4.7-7.3 9.9-9.3 15.3-53.4 3.8-94 32.2-94 66v64h268v-64c0-33.8-40.6-62.2-94-66-2-5.4-5.2-10.6-9.3-15.3C315.6 205.7 336 177.2 336 144c0-44.2-35.8-80-80-80z" fill="white"/>
          </svg>
        );
      } else {
        // Other Patient - Neutral silhouette
        return (
          <svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
            <path d="M256 256c52.805 0 96-43.195 96-96s-43.195-96-96-96-96 43.195-96 96 43.195 96 96 96zm0 48c-63.598 0-192 32.402-192 96v48h384v-48c0-63.598-128.402-96-192-96z" fill="white"/>
          </svg>
        );
      }
    }

    // Doctor SVGs - Medical professional silhouettes
    if (normalizedRole === 'doctor') {
      if (normalizedGender === 'male') {
        // Male Doctor - Professional with tie/coat
        return (
          <svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
            <path d="M256 256c52.805 0 96-43.195 96-96s-43.195-96-96-96-96 43.195-96 96 43.195 96 96 96z" fill="white"/>
            <path d="M256 304c-63.598 0-192 32.402-192 96v48h384v-48c0-63.598-128.402-96-192-96z" fill="white"/>
            <path d="M256 304v80" stroke="white" strokeWidth="12" strokeLinecap="round" opacity="0.4"/>
          </svg>
        );
      } else if (normalizedGender === 'female') {
        // Female Doctor - Professional woman with coat
        return (
          <svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
            <path d="M256 64c-44.2 0-80 35.8-80 80 0 33.2 20.4 61.7 49.3 73.7-4.1 4.7-7.3 9.9-9.3 15.3-53.4 3.8-94 32.2-94 66v64h268v-64c0-33.8-40.6-62.2-94-66-2-5.4-5.2-10.6-9.3-15.3C315.6 205.7 336 177.2 336 144c0-44.2-35.8-80-80-80z" fill="white"/>
          </svg>
        );
      } else {
        // Other Doctor - Neutral professional
        return (
          <svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
            <path d="M256 256c52.805 0 96-43.195 96-96s-43.195-96-96-96-96 43.195-96 96 43.195 96 96 96z" fill="white"/>
            <path d="M256 304c-63.598 0-192 32.402-192 96v48h384v-48c0-63.598-128.402-96-192-96z" fill="white"/>
          </svg>
        );
      }
    }

    // Staff SVGs - Business professional silhouettes
    if (normalizedRole === 'staff') {
      if (normalizedGender === 'male') {
        // Male Staff - Business professional
        return (
          <svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
            <path d="M256 256c52.805 0 96-43.195 96-96s-43.195-96-96-96-96 43.195-96 96 43.195 96 96 96z" fill="white"/>
            <path d="M256 304c-63.598 0-192 32.402-192 96v48h384v-48c0-63.598-128.402-96-192-96z" fill="white"/>
            <path d="M220 304l36 64 36-64" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity="0.3"/>
          </svg>
        );
      } else if (normalizedGender === 'female') {
        // Female Staff - Business professional
        return (
          <svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
            <path d="M256 64c-44.2 0-80 35.8-80 80 0 33.2 20.4 61.7 49.3 73.7-4.1 4.7-7.3 9.9-9.3 15.3-53.4 3.8-94 32.2-94 66v64h268v-64c0-33.8-40.6-62.2-94-66-2-5.4-5.2-10.6-9.3-15.3C315.6 205.7 336 177.2 336 144c0-44.2-35.8-80-80-80z" fill="white"/>
          </svg>
        );
      } else {
        // Other Staff - Neutral professional
        return (
          <svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
            <path d="M256 256c52.805 0 96-43.195 96-96s-43.195-96-96-96-96 43.195-96 96 43.195 96 96 96z" fill="white"/>
            <path d="M256 304c-63.598 0-192 32.402-192 96v48h384v-48c0-63.598-128.402-96-192-96z" fill="white"/>
          </svg>
        );
      }
    }

    // Default fallback
    return (
      <svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
        <path d="M256 256c52.805 0 96-43.195 96-96s-43.195-96-96-96-96 43.195-96 96 43.195 96 96 96zm0 48c-63.598 0-192 32.402-192 96v48h384v-48c0-63.598-128.402-96-192-96z" fill="white"/>
      </svg>
    );
  };

  // If imageUrl is provided, show the image instead of SVG
  if (imageUrl) {
    return (
      <div
        className={`
          ${sizeClasses[size]}
          rounded-full
          overflow-hidden
          shadow-lg
          bg-gradient-to-br ${getColorScheme()}
          ${className}
        `}
      >
        <img
          src={imageUrl}
          alt={`${role} avatar`}
          className="w-full h-full object-cover"
          onError={(e) => {
            // If image fails to load, hide it and show SVG fallback
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'block';
          }}
        />
        <div style={{ display: 'none' }} className="w-full h-full flex items-center justify-center">
          {getSVG()}
        </div>
      </div>
    );
  }

  // Default SVG avatar
  return (
    <div
      className={`
        ${sizeClasses[size]}
        rounded-full
        bg-gradient-to-br ${getColorScheme()}
        flex items-center justify-center
        shadow-lg
        ${className}
      `}
    >
      {getSVG()}
    </div>
  );
};

export default PersonAvatar;
