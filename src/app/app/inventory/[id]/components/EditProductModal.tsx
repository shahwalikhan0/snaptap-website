"use client";

import {
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Upload,
  Button,
  FormInstance,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { CATEGORIES } from "@/app/constants/categories";

interface EditProductModalProps {
  visible: boolean;
  onCancel: () => void;
  onUpdate: (values: Record<string, unknown>) => void;
  updating: boolean;
  form: FormInstance;
}

export function EditProductModal({
  visible,
  onCancel,
  onUpdate,
  updating,
  form,
}: EditProductModalProps) {
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      onOk={() => form.submit()}
      okText="Save Changes"
      confirmLoading={updating}
      title={
        <span className="text-lg font-bold text-content">Edit Product</span>
      }
      centered
      width={600}
      className="[&_.ant-modal-header]:!mb-6"
      okButtonProps={{
        className:
          "font-bold rounded-full h-10 px-6",
      }}
      cancelButtonProps={{
        className: "font-bold rounded-full h-10 px-6",
      }}
    >
      <Form
        layout="vertical"
        form={form}
        onFinish={onUpdate}
        className="space-y-4"
      >
        <Form.Item
          name="name"
          label={
            <span className="font-semibold text-content">
              Product Display Name
            </span>
          }
          rules={[{ required: true }]}
        >
          <Input className="h-11 rounded-control border-surface-line-strong focus:border-snaptap-blue-dark" />
        </Form.Item>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item
            name="price"
            label={
              <span className="font-semibold text-content">
                Unit Price (USD)
              </span>
            }
            rules={[{ required: true }]}
          >
            <InputNumber className="w-full h-11 flex items-center rounded-control border-surface-line-strong focus:border-snaptap-blue-dark" />
          </Form.Item>

          <Form.Item
            name="category"
            label={
              <span className="font-semibold text-content">
                Market Category
              </span>
            }
            rules={[{ required: true, message: "Category is required" }]}
          >
            <Select
              placeholder="Select a category"
              size="large"
              allowClear
              className="rounded-brand"
            >
              {CATEGORIES.map((category) => (
                <Select.Option key={category} value={category}>
                  {category}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </div>

        <Form.Item
          name="description"
          label={
            <span className="font-semibold text-content">
              Detailed Description
            </span>
          }
        >
          <Input.TextArea
            rows={4}
            className="rounded-control border-surface-line-strong focus:border-snaptap-blue-dark"
          />
        </Form.Item>

        <div className="flex items-center justify-between p-4 bg-surface-inset rounded-brand border border-surface-line">
          <div>
            <p className="font-bold text-content text-sm">Active</p>
            <p className="text-xs text-content-muted">
              Toggle visibility for AR viewer
            </p>
          </div>
          <Form.Item name="is_active" valuePropName="checked" className="mb-0">
            <Switch className="bg-content-disabled" />
          </Form.Item>
        </div>

        <Form.Item
          name="image"
          label={
            <span className="font-semibold text-content">
              Update Visual Asset
            </span>
          }
        >
          <Upload beforeUpload={() => false} maxCount={1} listType="picture">
            <Button
              icon={<UploadOutlined />}
              className="rounded-control border-dashed border-surface-line-strong h-11 w-full font-bold"
            >
              Choose New Image
            </Button>
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  );
}
