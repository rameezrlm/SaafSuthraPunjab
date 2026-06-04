import os
import re

directory = r'c:\Users\Hassan Arif\Desktop\mobile\Web\Relife-updated\frontend\src\pages\donations'

files = [
    'DonationListingsPage.jsx',
    'DonationsCollectedPage.jsx',
    'SuccessStoriesPage.jsx',
    'UrgentRequestsPanel.jsx',
    'VolunteerOpportunitiesPanel.jsx'
]

# Color mapping
replacements = {
    'urgent-requests': {
        'active': 'bg-rose-500 text-white',
        'inactive': 'border border-rose-200 bg-white text-rose-500 hover:bg-rose-50'
    },
    'collected': {
        'active': 'bg-indigo-500 text-white',
        'inactive': 'border border-indigo-200 bg-white text-indigo-500 hover:bg-indigo-50'
    },
    'volunteer-opportunities': {
        'active': 'bg-sky-500 text-white',
        'inactive': 'border border-sky-200 bg-white text-sky-500 hover:bg-sky-50'
    },
    'success-stories': {
        'active': 'bg-amber-500 text-white',
        'inactive': 'border border-amber-200 bg-white text-amber-600 hover:bg-amber-50'
    }
}

for filename in files:
    filepath = os.path.join(directory, filename)
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    for path_key, colors in replacements.items():
        # Match the block for the specific path_key. The link could be <Link to="..."> or <a href="...">
        # We look for something like 'donations/path_key' ... ? "bg-[#23b26d] text-white" : "border border-[#d0ede0] bg-white text-[#23b26d] hover:bg-[#f0fdf7]"
        
        pattern = re.compile(
            r'(/donations/' + path_key + r'.*?\?\s*)"bg-\[#23b26d\] text-white"(\s*:\s*)"border border-\[#d0ede0\] bg-white text-\[#23b26d\] hover:bg-\[#f0fdf7\]"',
            re.DOTALL | re.IGNORECASE
        )
        
        content = pattern.sub(r'\1"' + colors['active'] + r'"\2"' + colors['inactive'] + r'"', content)

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

print("Colors updated successfully!")
