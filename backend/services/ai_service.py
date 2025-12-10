import requests
import json
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Get API key from environment variable
AI_API_KEY = os.getenv("GEMINI_API_KEY")

if not AI_API_KEY:
    raise ValueError(
        "GEMINI_API_KEY not found in environment variables. "
        "Please create a .env file in the backend directory with your API key."
    )

def clean_markdown(text: str) -> str:
    """Remove markdown formatting while preserving professional structure and spacing"""
    import re
    
    # Remove code blocks first (```code```)
    text = re.sub(r'```[\s\S]*?```', '', text)
    
    # Remove inline code (`code`)
    text = re.sub(r'`(.+?)`', r'\1', text)
    
    # Remove headers but keep the text with proper spacing
    text = re.sub(r'^#{1,6}\s+(.+)$', r'\1\n', text, flags=re.MULTILINE)
    
    # Remove bold (**text** or __text__)
    text = re.sub(r'\*\*(.+?)\*\*', r'\1', text)
    text = re.sub(r'__(.+?)__', r'\1', text)
    
    # Remove italic (*text* or _text_)
    text = re.sub(r'\*([^*]+?)\*', r'\1', text)
    text = re.sub(r'_([^_]+?)_', r'\1', text)
    
    # Convert bullet points to clean format with proper indentation
    text = re.sub(r'^\s*[-*+]\s+(.+)$', r'  • \1', text, flags=re.MULTILINE)
    
    # Convert numbered lists to clean format
    text = re.sub(r'^\s*(\d+)\.\s+(.+)$', r'  \1. \2', text, flags=re.MULTILINE)
    
    # Preserve double line breaks (paragraph spacing)
    text = re.sub(r'\n\n+', '\n\n', text)
    
    # Add spacing after headers (lines that end with just text, no punctuation)
    text = re.sub(r'([A-Za-z])\n([A-Z])', r'\1\n\n\2', text)
    
    # Clean up any excessive whitespace at start/end
    text = text.strip()
    
    return text

def generate_response(user_msg: str, context: str = "") -> str:
    # Construct a prompt with context if available
    if context:
        system_prompt = f"""You are a helpful Data Insights Agent. 
The user has uploaded a CSV file. Here is the statistical summary of the data:
{context}

Please answer the user's question based on this data summary.
User Question: {user_msg}
"""
    else:
        system_prompt = user_msg

    # Using gemini-flash-latest (confirmed available model)
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={AI_API_KEY}"
    headers = {"Content-Type": "application/json"}
    payload = {
        "contents": [{
            "parts": [{"text": system_prompt}]
        }]
    }

    try:
        response = requests.post(url, headers=headers, json=payload)
        response.raise_for_status()
        data = response.json()
        
        # Extract text from Gemini response structure
        # Response format: { candidates: [ { content: { parts: [ { text: "..." } ] } } ] }
        if "candidates" in data and data["candidates"]:
            candidate = data["candidates"][0]
            if "content" in candidate and "parts" in candidate["content"]:
                raw_text = candidate["content"]["parts"][0]["text"]
                # Clean markdown formatting for cleaner output
                return clean_markdown(raw_text)
        
        return "I'm sorry, I couldn't generate a response."
    except requests.exceptions.HTTPError as e:
        # Get detailed error message from response
        error_details = ""
        try:
            error_json = e.response.json()
            error_details = f"\n\nAPI Response: {json.dumps(error_json, indent=2)}"
        except:
            error_details = f"\n\nResponse Text: {e.response.text}"
        
        error_msg = f"HTTP Error: {e}{error_details}"
        
        if e.response.status_code == 403:
            error_msg = (
                "⚠️ API Key Error (403 Forbidden):\n\n"
                "Your Gemini API key appears to be invalid or restricted. Please:\n"
                "1. Generate a new API key at https://aistudio.google.com/app/apikey\n"
                "2. Enable billing in Google Cloud Console (if not already enabled)\n"
                "3. Ensure the Generative Language API is enabled\n"
                "4. Update your .env file with the new key\n"
                "5. Restart the backend server"
            )
        elif e.response.status_code == 400:
            error_msg = (
                f"⚠️ Bad Request Error (400):\n\n"
                f"The API request was malformed. Common causes:\n"
                f"1. API key is incomplete or invalid (check .env file)\n"
                f"2. Model name is incorrect\n"
                f"3. Request payload format is wrong\n\n"
                f"Debug Info:\n"
                f"- API Key starts with: {AI_API_KEY[:10]}... (length: {len(AI_API_KEY)})\n"
                f"- Expected length: 39 characters\n"
                f"{error_details}"
            )
        
        print(f"Error calling Gemini API: {error_msg}")
        return error_msg
    except Exception as e:
        print(f"Error calling Gemini API: {e}")
        return f"Unexpected error: {str(e)}"

def generate_insights_from_summary(summary: dict, business_metrics: dict) -> str:
    """
    Generates business insights based on EDA summary and computed metrics.
    """
    user_content = (
        "You are given a summary and business metrics for past sales data. "
        "Use ONLY this information to reason. Do NOT say you cannot calculate things. "
        "Base all conclusions strictly on the numbers given.\n\n"
        "SUMMARY:\n"
        f"{json.dumps(summary, indent=2)}\n\n"
        "BUSINESS_METRICS:\n"
        f"{json.dumps(business_metrics, indent=2)}\n\n"
        "Task: Provide clear, profit-focused insights for a small business owner. "
        "Explain what drives revenue, which products/categories perform best or worst, "
        "and give 3-5 concrete actions to increase profit (e.g., focus on top categories, "
        "bundle slow movers, adjust pricing, run promos on certain days, etc.)."
    )

    # Use generate_response to handle the API call
    return generate_response(user_content)
