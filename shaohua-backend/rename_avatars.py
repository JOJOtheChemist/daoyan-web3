import json
import os

base_dir = "/Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/嘉宾资料"
avatars_dir = os.path.join(base_dir, "guests_avatars")
json_path = os.path.join(base_dir, "guests_data.json")

def process():
    if not os.path.exists(json_path):
        print(f"Error: {json_path} not found")
        return

    with open(json_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    updated_count = 0
    renamed_count = 0

    for guest in data:
        old_avatar_name = guest.get('avatar')
        name = guest.get('name')
        
        if not old_avatar_name or not name:
            continue

        # Clean name for filename (though guest names should be mostly fine)
        # Replacing slashes just in case, though they shouldn't be in names
        safe_name = name.replace('/', '_').replace('\\', '_').strip()
        new_avatar_name = f"{safe_name}.jpg"

        old_path = os.path.join(avatars_dir, old_avatar_name)
        new_path = os.path.join(avatars_dir, new_avatar_name)

        # Check if old file exists
        if os.path.exists(old_path):
            try:
                # Rename the file if it's different
                if old_avatar_name != new_avatar_name:
                    # If new path already exists, we might want to be careful
                    if os.path.exists(new_path) and old_path != new_path:
                        print(f"Warning: Destination {new_avatar_name} already exists. Overwriting.")
                    
                    os.rename(old_path, new_path)
                    renamed_count += 1
                    print(f"Renamed: {old_avatar_name} -> {new_avatar_name}")
                
                # Update JSON entry
                guest['avatar'] = new_avatar_name
                updated_count += 1
            except Exception as e:
                print(f"Error renaming {old_avatar_name}: {e}")
        else:
            print(f"File not found for guest {name}: {old_avatar_name}")
            # Still update JSON if the new file already exists (maybe already renamed?)
            if os.path.exists(new_path):
                guest['avatar'] = new_avatar_name
                updated_count += 1
                print(f"Path already exists, updated JSON for: {name}")

    # Write updated JSON back
    with open(json_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"\nSummary:")
    print(f"Files renamed: {renamed_count}")
    print(f"JSON entries updated: {updated_count}")

if __name__ == "__main__":
    process()
