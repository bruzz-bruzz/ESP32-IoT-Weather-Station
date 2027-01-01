#ifndef CONFIG_H
#define CONFIG_H

// WiFi Credentials
const char* ssid = "your_wifi_ssid";
const char* password = "your_wifi_password";

// Supabase Configuration
// Replace with your project details
String supabase_url = "https://your-project-id.supabase.co/rest/v1/readings";
String anon_key = "your_anon_key";

// Sleep Settings (in seconds)
#define TIME_TO_SLEEP 1800 

#endif
