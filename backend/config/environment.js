/**
 * Environment configuration validation and setup
 * Ensures all required environment variables are present and valid
 */

const requiredEnvVars = [
  'MONGO_URI',
  'JWT_SECRET'
];

const optionalEnvVars = {
  'PORT': '5000',
  'NODE_ENV': 'development',
  'CORS_ORIGIN': 'http://localhost:3000',
  'JWT_EXPIRES_IN': '7d'
};

/**
 * Validate required environment variables
 */
function validateEnvironment() {
  const missingVars = [];
  
  // Check required variables
  requiredEnvVars.forEach(varName => {
    if (!process.env[varName]) {
      missingVars.push(varName);
    }
  });

  if (missingVars.length > 0) {
    console.error('❌ Missing required environment variables:');
    missingVars.forEach(varName => {
      console.error(`   - ${varName}`);
    });
    console.error('\nPlease create a .env file in the backend directory with the required variables.');
    console.error('Example .env file:');
    console.error('MONGO_URI=mongodb://localhost:27017/taskmanagement');
    console.error('JWT_SECRET=your_super_secure_jwt_secret_key');
    process.exit(1);
  }

  // Set default values for optional variables
  Object.entries(optionalEnvVars).forEach(([varName, defaultValue]) => {
    if (!process.env[varName]) {
      process.env[varName] = defaultValue;
      console.log(`⚠️  Using default value for ${varName}: ${defaultValue}`);
    }
  });

  // Validate specific formats
  validateSpecificFormats();
  
  console.log('✅ Environment variables validated successfully');
}

/**
 * Validate specific environment variable formats
 */
function validateSpecificFormats() {
  // Validate MongoDB URI
  if (!process.env.MONGO_URI.startsWith('mongodb://') && !process.env.MONGO_URI.startsWith('mongodb+srv://')) {
    console.error('❌ MONGO_URI must start with mongodb:// or mongodb+srv://');
    process.exit(1);
  }

  // Validate JWT Secret length
  if (process.env.JWT_SECRET.length < 32) {
    console.error('❌ JWT_SECRET must be at least 32 characters long for security');
    process.exit(1);
  }

  // Validate PORT if provided
  if (process.env.PORT && (isNaN(process.env.PORT) || process.env.PORT < 1 || process.env.PORT > 65535)) {
    console.error('❌ PORT must be a valid number between 1 and 65535');
    process.exit(1);
  }

  // Validate NODE_ENV
  const validEnvs = ['development', 'production', 'test'];
  if (!validEnvs.includes(process.env.NODE_ENV)) {
    console.warn(`⚠️  NODE_ENV "${process.env.NODE_ENV}" is not standard. Valid values: ${validEnvs.join(', ')}`);
  }
}

/**
 * Get configuration object with validated environment variables
 */
function getConfig() {
  validateEnvironment();
  
  return {
    port: parseInt(process.env.PORT, 10),
    mongoUri: process.env.MONGO_URI,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN,
    nodeEnv: process.env.NODE_ENV,
    corsOrigin: process.env.CORS_ORIGIN,
    isDevelopment: process.env.NODE_ENV === 'development',
    isProduction: process.env.NODE_ENV === 'production',
    isTest: process.env.NODE_ENV === 'test'
  };
}

/**
 * Display configuration summary (without sensitive data)
 */
function displayConfig() {
  const config = getConfig();
  
  console.log('\n📋 Application Configuration:');
  console.log(`   Environment: ${config.nodeEnv}`);
  console.log(`   Port: ${config.port}`);
  console.log(`   CORS Origin: ${config.corsOrigin}`);
  console.log(`   JWT Expires: ${config.jwtExpiresIn}`);
  console.log(`   MongoDB: ${config.mongoUri.replace(/\/\/[^:]+:[^@]+@/, '//*****:*****@')}`);
  console.log('');
}

module.exports = {
  validateEnvironment,
  getConfig,
  displayConfig
};
