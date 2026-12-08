import os
from google import genai

try:
    client = genai.Client(api_key='YOUR_GEMINI_API_KEY_HERE')
    response = client.models.generate_content(
        model='gemini-pro',
        contents='Hi'
    )
    print(response.text)
except Exception as e:
    print('ERROR:', e)
