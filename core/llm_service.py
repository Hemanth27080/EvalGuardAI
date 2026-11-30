
import requests
from django.conf import settings


def generate_answer(prompt, model=None, output_format=None):

    provider = getattr(settings, "AI_PROVIDER", "ollama").lower()

    try:
        if provider == "groq":

            api_key = getattr(settings, "GROQ_API_KEY", None)

            if not api_key:
                raise Exception("Groq API key is not configured.")

            selected_model = model or settings.GROQ_MODEL

            url = "https://api.groq.com/openai/v1/chat/completions"

            headers = {
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            }

            payload = {
                "model": selected_model,
                "messages": [
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                "temperature": 0.2,
            }

            if output_format:
                payload["response_format"] = {
                    "type": "json_object"
                }

            response = requests.post(
                url,
                headers=headers,
                json=payload,
                timeout=120
            )

            response.raise_for_status()

            result = response.json()

            return result["choices"][0]["message"]["content"]

        elif provider == "ollama":

            selected_model = model or settings.OLLAMA_MODEL

            payload = {
                "model": selected_model,
                "prompt": prompt,
                "stream": False
            }

            if output_format:
                payload["format"] = output_format

            response = requests.post(
                settings.OLLAMA_URL,
                json=payload,
                timeout=120
            )

            response.raise_for_status()

            result = response.json()

            return result["response"]

        else:
            raise Exception(f"Unsupported AI provider: {provider}")

    except requests.exceptions.ConnectionError:
        raise Exception(f"Could not connect to {provider}.")

    except requests.exceptions.Timeout:
        raise Exception(f"{provider} request timed out.")

    except requests.exceptions.HTTPError as error:
        raise Exception(f"{provider} API returned an HTTP error: {error.response.status_code}")

    except requests.exceptions.RequestException as error:
        raise Exception(f"{provider} API error: {error}")
