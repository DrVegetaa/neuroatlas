import sys
sys.path.insert(0, r'C:\Users\hussa\py_packages')
try:
    import nibabel; print('nibabel', nibabel.__version__)
except ImportError as e: print('nibabel MISSING:', e)
try:
    from PIL import Image; print('Pillow ok')
except ImportError as e: print('Pillow MISSING:', e)
try:
    import numpy; print('numpy', numpy.__version__)
except ImportError as e: print('numpy MISSING:', e)
try:
    import requests; print('requests ok')
except ImportError as e: print('requests MISSING:', e)
