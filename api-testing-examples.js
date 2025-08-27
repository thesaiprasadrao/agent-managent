/**
 * API Testing Examples
 * This file contains examples of how to use the JWT token for API testing
 */

// Sample JWT Token for testing
const JWT_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.KMUFsIDTnFmyG3nMiGM6H9FNFUROf3wh7SmqJp-QV30';

// Base API URL
const API_BASE_URL = 'http://localhost:5000/api';

// Example API calls using the JWT token

/* 
=== AUTHENTICATION ENDPOINTS ===
*/

// Login (to get a real token)
const loginExample = `
curl -X POST ${API_BASE_URL}/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "admin@taskmanagement.com",
    "password": "your_password"
  }'
`;

/* 
=== AGENT ENDPOINTS ===
*/

// Get all agents
const getAllAgentsExample = `
curl -X GET ${API_BASE_URL}/agents \\
  -H "Authorization: Bearer ${JWT_TOKEN}" \\
  -H "Content-Type: application/json"
`;

// Create a new agent
const createAgentExample = `
curl -X POST ${API_BASE_URL}/agents \\
  -H "Authorization: Bearer ${JWT_TOKEN}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "John Doe",
    "email": "john.doe@example.com",
    "mobileNumber": "+1234567890",
    "password": "SecurePassword123!"
  }'
`;

// Update an agent
const updateAgentExample = `
curl -X PUT ${API_BASE_URL}/agents/AGENT_ID \\
  -H "Authorization: Bearer ${JWT_TOKEN}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "John Doe Updated",
    "isActive": true
  }'
`;

// Delete an agent
const deleteAgentExample = `
curl -X DELETE ${API_BASE_URL}/agents/AGENT_ID \\
  -H "Authorization: Bearer ${JWT_TOKEN}"
`;

/* 
=== TASK ENDPOINTS ===
*/

// Upload CSV file
const uploadCSVExample = `
curl -X POST ${API_BASE_URL}/tasks/upload \\
  -H "Authorization: Bearer ${JWT_TOKEN}" \\
  -F "file=@sample-tasks.csv"
`;

// Distribute tasks to agents
const distributeTasksExample = `
curl -X POST ${API_BASE_URL}/tasks/distribute \\
  -H "Authorization: Bearer ${JWT_TOKEN}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "agentIds": ["AGENT_ID_1", "AGENT_ID_2"]
  }'
`;

// Check job status
const checkJobStatusExample = `
curl -X GET ${API_BASE_URL}/tasks/job/JOB_ID \\
  -H "Authorization: Bearer ${JWT_TOKEN}"
`;

// Get agent tasks
const getAgentTasksExample = `
curl -X GET ${API_BASE_URL}/tasks/agent/AGENT_ID \\
  -H "Authorization: Bearer ${JWT_TOKEN}"
`;

/* 
=== HEALTH CHECK ===
*/

// Health check (no authentication needed)
const healthCheckExample = `
curl -X GET ${API_BASE_URL}/health
`;

/*
=== POSTMAN COLLECTION ===
You can also import this into Postman:
*/

const postmanCollection = {
  "info": {
    "name": "Task Management API",
    "description": "API collection for Task Management System"
  },
  "auth": {
    "type": "bearer",
    "bearer": [
      {
        "key": "token",
        "value": JWT_TOKEN,
        "type": "string"
      }
    ]
  },
  "item": [
    {
      "name": "Authentication",
      "item": [
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": JSON.stringify({
                "email": "admin@taskmanagement.com",
                "password": "your_password"
              })
            },
            "url": {
              "raw": `${API_BASE_URL}/auth/login`,
              "host": [API_BASE_URL],
              "path": ["auth", "login"]
            }
          }
        }
      ]
    },
    {
      "name": "Agents",
      "item": [
        {
          "name": "Get All Agents",
          "request": {
            "method": "GET",
            "url": {
              "raw": `${API_BASE_URL}/agents`,
              "host": [API_BASE_URL],
              "path": ["agents"]
            }
          }
        },
        {
          "name": "Create Agent",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": JSON.stringify({
                "name": "John Doe",
                "email": "john.doe@example.com",
                "mobileNumber": "+1234567890",
                "password": "SecurePassword123!"
              })
            },
            "url": {
              "raw": `${API_BASE_URL}/agents`,
              "host": [API_BASE_URL],
              "path": ["agents"]
            }
          }
        }
      ]
    }
  ]
};

/*
=== JAVASCRIPT FETCH EXAMPLES ===
*/

// Example using fetch in JavaScript
const fetchExamples = {
  // Get all agents
  getAllAgents: async () => {
    const response = await fetch(`${API_BASE_URL}/agents`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${JWT_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    return response.json();
  },

  // Create agent
  createAgent: async (agentData) => {
    const response = await fetch(`${API_BASE_URL}/agents`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${JWT_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(agentData)
    });
    return response.json();
  },

  // Upload CSV
  uploadCSV: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE_URL}/tasks/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${JWT_TOKEN}`
      },
      body: formData
    });
    return response.json();
  }
};

console.log('🔧 API Testing Examples loaded');
console.log('📝 JWT Token:', JWT_TOKEN);
console.log('🌐 API Base URL:', API_BASE_URL);
console.log('📖 Copy the curl examples above to test the API');

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    JWT_TOKEN,
    API_BASE_URL,
    postmanCollection,
    fetchExamples,
    examples: {
      loginExample,
      getAllAgentsExample,
      createAgentExample,
      updateAgentExample,
      deleteAgentExample,
      uploadCSVExample,
      distributeTasksExample,
      checkJobStatusExample,
      getAgentTasksExample,
      healthCheckExample
    }
  };
}
