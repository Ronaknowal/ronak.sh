"""NOT RUN FOR THIS LESSON: it needs downloaded weights. The calls follow the source of transformers 5.5.4.

    python use_sam2.py picture.jpg 420 310
    python use_sam2.py clip.mp4 420 310
"""
import sys

import torch
from transformers import Sam2Model, Sam2Processor, Sam2VideoModel, Sam2VideoProcessor
from transformers.image_utils import load_image
from transformers.video_utils import load_video

NAME = "facebook/sam2.1-hiera-tiny"


def for_sam(x, y, width, height, side=1024):
    """Our clicks are edge coordinates. The model resizes to side x side and then adds 0.5 itself."""
    return [x - .5 * width / side, y - .5 * height / side]


@torch.inference_mode()
def masks_for_click(picture, x, y):
    processor, model = Sam2Processor.from_pretrained(NAME), Sam2Model.from_pretrained(NAME).eval()
    inputs = processor(images=picture, input_points=[[[for_sam(x, y, *picture.size)]]], input_labels=[[[1]]], return_tensors="pt")
    out = model(**inputs, multimask_output=True)
    masks = processor.post_process_masks(out.pred_masks, inputs["original_sizes"])[0][0]
    return masks, out.iou_scores[0, 0]                          # three masks and the model's own scores


@torch.inference_mode()
def follow(frames, x, y):
    processor, model = Sam2VideoProcessor.from_pretrained(NAME), Sam2VideoModel.from_pretrained(NAME).eval()
    session = processor.init_video_session(video=frames)
    height, width = session.video_height, session.video_width
    processor.add_inputs_to_inference_session(session, frame_idx=0, obj_ids=1, input_points=[[[for_sam(x, y, width, height)]]], input_labels=[[[1]]])
    model(session, frame_idx=0)
    for out in model.propagate_in_video_iterator(session):
        mask = processor.post_process_masks([out.pred_masks], [[height, width]])[0][0, 0]
        yield out.frame_idx, mask, out.object_score_logits      # below 0: the model believes the object is not visible


if __name__ == "__main__":
    path, x, y = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
    if path.lower().endswith((".mp4", ".mov", ".webm")):
        for number, mask, visible in follow(load_video(path)[0], x, y):
            print(number, int(mask.sum()), "pixels")
    else:
        masks, own = masks_for_click(load_image(path), x, y)
        for mask, score in zip(masks, own):
            print(int(mask.sum()), "pixels, own score", round(score.item(), 2))
