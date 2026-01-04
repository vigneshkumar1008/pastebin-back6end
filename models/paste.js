const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Paste = sequelize.define(
  "Paste",
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    max_views: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    remaining_views: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    tableName: "pastes",
    timestamps: false,
  }
);

module.exports = Paste;
