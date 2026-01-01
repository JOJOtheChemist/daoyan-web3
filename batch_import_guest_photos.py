import os
import json
import shutil
import re

# Configuration
PROJECT_ROOT = os.getcwd()
REFERENCE_ROOT = '/Users/yeya/Documents/HBuilderProjects/建骞活动报名前端参考/中关村创坛海报'
ACTIVITIES_DATA_PATH = os.path.join(PROJECT_ROOT, 'static/activity-temp/activities_data.js')
TARGET_GUEST_DIR = os.path.join(PROJECT_ROOT, 'static/guests-temp')

def load_js_data(path):
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    # Extract the array content (simple parsing)
    match = re.search(r'export const activitiesData = (\[.*\]);', content, re.DOTALL)
    if match:
        # Evaluate safely or use json loading if format permits, 
        # but JS file might have trailing commas or keys without quotes.
        # Since we need to modify and write back, manual parsing/replacing is safer for preserving format.
        return content
    return None

def main():
    if not os.path.exists(ACTIVITIES_DATA_PATH):
        print(f"Error: {ACTIVITIES_DATA_PATH} not found")
        return

    # Read the JS file content
    with open(ACTIVITIES_DATA_PATH, 'r', encoding='utf-8') as f:
        js_content = f.read()

    # Iterate diligently through activity folders in reference
    for activity_folder in os.listdir(REFERENCE_ROOT):
        # We expect folders like activity_01, activity_02, etc.
        if not activity_folder.startswith('activity_'):
            continue
            
        full_activity_path = os.path.join(REFERENCE_ROOT, activity_folder)
        guests_dir = os.path.join(full_activity_path, 'guests')
        
        if not os.path.exists(guests_dir):
            continue

        print(f"Processing {activity_folder}...")
        
        # Create target directory for this activity's guest photos
        target_activity_dir = os.path.join(TARGET_GUEST_DIR, activity_folder)
        if not os.path.exists(target_activity_dir):
            os.makedirs(target_activity_dir)

        # Scan for guest_X.json files
        for file in os.listdir(guests_dir):
            if file.startswith('guest_') and file.endswith('.json'):
                # Extract index/id, e.g. guest_2.json -> 2
                base_name = os.path.splitext(file)[0] # guest_2
                
                # Look for corresponding photo
                # Valid extensions: .png, .jpg, .jpeg
                photo_filename = None
                for ext in ['.png', '.jpg', '.jpeg']:
                    possible_name = f"{base_name}_photo{ext}"
                    if os.path.exists(os.path.join(guests_dir, possible_name)):
                        photo_filename = possible_name
                        break
                
                if not photo_filename:
                    print(f"  No photo found for {file}, skipping.")
                    continue

                # Read JSON to get name
                try:
                    with open(os.path.join(guests_dir, file), 'r', encoding='utf-8') as jf:
                        guest_data = json.load(jf)
                        guest_name = guest_data.get('name', '').strip()
                except Exception as e:
                    print(f"  Error reading {file}: {e}")
                    continue

                if not guest_name:
                    continue

                # Now we have: guest_name AND local photo file
                # 1. Copy photo to target
                src_photo = os.path.join(guests_dir, photo_filename)
                dst_photo = os.path.join(target_activity_dir, photo_filename)
                shutil.copy2(src_photo, dst_photo)
                
                # 2. Update JS content
                # Search pattern: look for the guest object by name
                # We look for "name": "guest_name" and ensure it doesn't already have local_photo
                # This is a simple regex string replacement to inject the field.
                
                # Pattern: { ... "name": "NAME" ... }
                # We need to find the specific block for this guest. 
                # Since regex matching across lines for specific blocks is tricky,
                # we will use a specific marker approach.
                
                # Find: "name": "Guests Name",
                # Replace with: "name": "Guest Name",\n        "local_photo": "/static/guests-temp/activity_XX/filename",
                
                # Check if already has local_photo to avoid duplicates or overwrites if we want
                # Logic: Find the name line. Check next few lines for local_photo.
                
                # Build the replacement path
                relative_path = f"/static/guests-temp/{activity_folder}/{photo_filename}"
                
                # Regex to find the name key-value pair, allowing for whitespace variations
                # We use specific quoting as per the file format
                search_pattern = re.compile(f'("name":\\s*"{re.escape(guest_name)}"[^}}]*)', re.DOTALL)
                
                # We need to be careful not to match if local_photo is already there?
                # Actually, the user might want to update it.
                
                # Let's verify if the guest exists in the file first
                if guest_name not in js_content:
                    print(f"  Guest '{guest_name}' not found in JS data, skipping.")
                    continue
                    
                # To insert local_photo safely:
                # We find the line containing "name": "Guest Name"
                # And we append the local_photo line after it.
                
                # Simple string replacement for exact line match might be safer for this structure
                target_str = f'"name": "{guest_name}"'
                if target_str in js_content:
                     # Check if we already added it (maybe manually or previous run)
                     # We can construct a unique check.
                     # But simple approach: Replace ` "name": "NAME"` with ` "name": "NAME", "local_photo": "PATH"`
                     # Wait, JSON keys in the JS file are quoted? The file view showed keys might be unquoted or quoted.
                     # Let's check the file view from previous turns.
                     # The snippet showed: "name": "画小二",
                     
                     # We will do a replacement that adds the field if it's not immediately present? 
                     # Or simpler: Regex replace.
                     
                     pattern = f'("name":\\s*"{re.escape(guest_name)}")'
                     replacement = f'\\1,\n        "local_photo": "{relative_path}"'
                     
                     # Only verify we haven't added it yet for this specific guest to avoid double props
                     # A crude check: look at the context. 
                     # Actually, if we just run this once, it's fine. 
                     # If we run it twice, we might duplicate.
                     # Better: Check if relative_path is already in file associated with this guest? Hard with regex.
                     
                     # Let's try to match: "name": "NAME"(?!.*local_photo) 
                     # That checks ahead.
                     
                     # Given the structure is consistent:
                     # {
                     #   "name": "...",
                     #   "title": "..."
                     # }
                     
                     # We can replace `"name": "..."` with `"name": "...", "local_photo": "..."`
                     # But we must be sure we aren't creating invalid JS (commas etc).
                     
                     # Safe bet:
                     # 1. Find loc of `"name": "NAME"`
                     # 2. Check if `local_photo` is in the next 50 chars?
                     
                     pass # handled in the actual modification block below

                # Perform substitution
                # Note: We replace the name line with name line + comma + new line + local_photo
                # But we need to make sure we don't break previous comma logic.
                # In the file, keys are quoted.
                
                def replace_callback(match):
                    # Check if local_photo is already explicitly defined right after
                    # This is a bit weak but works for standard formatted files
                    snippet = js_content[match.end():match.end()+100]
                    if 'local_photo' in snippet:
                        return match.group(0) # No change
                    return f'{match.group(1)},\n        "local_photo": "{relative_path}"'

                js_content = re.sub(pattern, replace_callback, js_content)
                print(f"  Mapped {guest_name} -> {photo_filename}")

    # Save the updated JS file
    with open(ACTIVITIES_DATA_PATH, 'w', encoding='utf-8') as f:
        f.write(js_content)
    print("activities_data.js updated successfully.")

if __name__ == "__main__":
    main()
