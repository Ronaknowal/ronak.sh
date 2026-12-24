"""What goes in and what comes out of two library models. Random weights: shapes only, the values mean nothing."""
import torch
from torchvision.models.detection import keypointrcnn_resnet50_fpn
from torchvision.models.video import r3d_18

torch.set_num_threads(4)
torch.manual_seed(0)
# People first: a detector whose boxes are followed by one 56 x 56 map per joint and person.
pose = keypointrcnn_resnet50_fpn(weights=None, weights_backbone=None, box_score_thresh=0.0, box_detections_per_img=3).eval()
clip_model = r3d_18(weights=None).eval()
with torch.no_grad():
    out = pose([torch.rand(3, 240, 320)])[0]  # a list of pictures: colours, height, width, values 0 to 1
    names = clip_model(torch.rand(2, 3, 16, 112, 112))  # clips, colours, frames, height, width
for key, value in out.items():
    print(f"{key:17s}{tuple(value.shape)}")
print(f"{'action scores':17s}{tuple(names.shape)}")
