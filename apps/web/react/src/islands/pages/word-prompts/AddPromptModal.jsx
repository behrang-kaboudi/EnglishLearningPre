import { useMemo, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  MenuItem,
  TextField,
  Stack,
  CircularProgress,
} from "@mui/material";

export default function AddPromptModal({
  open,
  onClose,
  onSubmit,
  categories = [],
}) {
  const defaultCategories = useMemo(
    () =>
      categories.length
        ? categories
        : ["General", "Writing", "Translation", "Brainstorm"],
    [categories]
  );

  const [formValues, setFormValues] = useState({
    category: defaultCategories[0] || "",
    field_name: "",
    description: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFieldChange = (field) => (event) => {
    setFormValues((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleClose = () => {
    if (isSubmitting) return;
    onClose?.();
  };

  const handleSubmit = () => {
    if (!formValues.field_name.trim() || !formValues.description.trim()) {
      return;
    }
    setIsSubmitting(true);
    const payload = {
      category: formValues.category,
      field_name: formValues.field_name.trim(),
      description: formValues.description.trim(),
    };
    socket.emit(
      "word-prompts",
      {
        signal: "addPrompt",
        data: payload,
      },
      (data) => {
        setTimeout(() => {
          onSubmit?.(payload);
          setIsSubmitting(false);
          setFormValues({
            category: defaultCategories[0] || "",
            field_name: "",
            description: "",
          });
          onClose?.();
        }, 300);
        // setText(textToCopy);
      }
    );
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Add New Prompt</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <TextField
            select
            label="Category"
            value={formValues.category}
            onChange={handleFieldChange("category")}
            disabled={isSubmitting}
          >
            {defaultCategories.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Prompt Name"
            value={formValues.field_name}
            onChange={handleFieldChange("field_name")}
            disabled={isSubmitting}
          />
          <TextField
            label="Prompt Content"
            value={formValues.description}
            onChange={handleFieldChange("description")}
            multiline
            minRows={4}
            disabled={isSubmitting}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={isSubmitting}
        >
          {isSubmitting ? <CircularProgress size={20} /> : "Submit"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
